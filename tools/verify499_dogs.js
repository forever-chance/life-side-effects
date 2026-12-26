// Проверки сборки 499 «Собачники и прогулки» и «Приёмный ребёнок как фон»
// (dogs499-data.js, dogs499.js, adopt499-data.js, adopt499.js, adopt499-win.js).
//   node tools/verify499_dogs.js            — с индексом цен 294
//   INF=off node tools/verify499_dogs.js    — без индекса
//   BASE=1 — index.html без файлов 499: проверки нового поведения падают.
// Под navigator.webdriver новое включают window.__dogs499On и window.__adopt499On.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const NOFILES = INDEX0.replace(/<script src="(dogs499(-data)?|adopt499(-data|-win)?)\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NOFILES : INDEX0;
const FLAGS = ['dogs499', 'adopt499'];
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1500) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));
const acorn = (() => { try { return require('acorn'); } catch (e) { return require('/opt/node-tools/node_modules/acorn'); } })();

async function page(browser, { country = 'de', seed = 499, age = '18', gender = 'm', inf = process.env.INF || '', flags = FLAGS, index = INDEX, pre = '' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => { let d = 1764000000000; Date.now = () => d++; });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, inf);
  await ctx.addInitScript(flags => { for (const f of flags) window['__' + f + 'On'] = true; }, flags);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: index, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx);
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(([seed, country, age, gender, pre]) => {
    try { localStorage.clear(); } catch (e) {}
    if (pre) (0, eval)(pre);
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', age); set('gender', gender); set('name', '');
    Math.random = seeded269(seed); if (window.__detBirth) __detBirth();
    start(); if (window.__detAfter) __detAfter();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    window.__close = () => { for (let i = 0; i < 6 && $('#modal').open; i++) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; } if (s.director277) s.director277.y = null; };
    window.__month = (keep) => {
      __close(); s.clock.running = false; s.illness = null; __room(); advanceMonth(); if (!keep) s.pending = []; if ($('#modal').open) closeModal();
      if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if (!keep) s.pending = []; if ($('#modal').open) closeModal(); }
    };
    window.__grow = (to = 30) => { const d = to - s.age; s.age = to; s.birthYear = s.year - to; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d; ensureRelations(); };
    window.__adult = (o = {}) => {
      __grow(o.age || 30); s.job = null; s.cash = c().cost * 6;
      try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {}
      __close(); s.cash = c().cost * 6; s.pending = []; s.clock.running = false; s.illness = null;
      if (s.character43) s.character43.ids = [];
    };
    window.__dog = (o = {}) => {
      s.pets = s.pets || [];
      const p = Object.assign({ id: 'dog499', kind: 'dog', name: 'Рекс', sex38: 'm', months: 36, withYou: 30, trait: 'встречает у двери', bond: 50, alive: true, life: 200, lastCare: -1, notes: [], seen2772: 1, owner291: 1 }, o);
      p.household183 = { owner: 'player', keeper: 'player', payer: 'player', country: s.country, city: residenceCity() };
      s.pets.push(p); ensurePets38(); return p;
    };
    window.__person = (role, bond = 60, age = s.age, gender) => { const p = person(role, age, gender, s.country); p.city18 = residenceCity(); s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = bond; p.age = age; p.alive = true; if (gender) p.gender = gender; if (p.inner) { p.inner.trust = 60; p.inner.strain = 5; } return p; };
    window.__labels = () => [...document.querySelectorAll('#modal button')].filter(b => !b.closest('.modal-closebar38')).map(b => ((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim()));
    window.__click = re => { const b = [...document.querySelectorAll('#modal button')].find(b => re.test((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim())); if (!b) return false; b.click(); return true; };
    window.__modal = () => document.querySelector('#modal')?.innerText || '';
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = () => { n++; return R(); }; return () => { Math.random = R; return n; }; };
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
    window.__park = id => { const n = s.clock.tasks.length; forceRun276(() => startPark499(id)); return s.clock.tasks.length > n; };
  }, [seed, country, age, gender, pre]);
  return { pg, ctx, errors };
}

(async () => {
  console.log((BASE ? 'BASE: без файлов 499' : 'код: 499') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  // ---------- 0. Подключение и правила ----------
  {
    const ix = INDEX0, at = f => ix.indexOf('src="' + f);
    check(at('dogs499-data.js') > at('fixes487.js') && at('dogs499.js') > at('dogs499-data.js') && at('adopt499-data.js') > at('dogs499.js') && at('adopt499.js') > at('adopt499-data.js') && at('adopt499.js') < at('fixes27590-data.js'), '0. файлы 499 — после fixes487, перед fixes27590*.js');
    check(at('adopt499-win.js') > 0 && at('adopt499-win.js') < at('gate277b.js'), '0. adopt499-win.js — до gate277b.js');
    const assets = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'));
    check(['dogs499-data.js', 'dogs499.js', 'adopt499-data.js', 'adopt499.js', 'adopt499-win.js'].every(f => assets.includes(f)), '0. новые файлы — в offline-assets.json');
    const ver = require('./lib/ver454');
    const wk = fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8'), ld = fs.readFileSync(path.join(ROOT, 'launch414-data.js'), 'utf8');
    check(ver.cache(wk, 358) && /name:'(499|5\d\d)'/.test(ld) && ver.cache(ld.replace(/cache:'/, "life-offline-"), 358), '0. кэш не меньше 317.358, build414 — 499 и новее');
    check(ver.dv(ix, 358), '0. ?v у director277-data.js — по кэшу');
    for (const f of ['dogs499.js', 'adopt499.js', 'adopt499-win.js']) {
      const code = fs.readFileSync(path.join(ROOT, f), 'utf8'), ast = acorn.parse(code, { ecmaVersion: 2022 });
      check(!ast.body.some(n => n.type === 'VariableDeclaration' && n.kind !== 'const'), '0. ' + f + ': верхних let/var нет (проба 351)');
      check(!/Math\.random\(\)/.test(code), '0. ' + f + ' не зовёт Math.random()');
    }
    const ta = fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8');
    check(['dogs499-data.js', 'adopt499-data.js'].every(f => new RegExp("LIVE_DATA = \\{[^}]*'" + f.replace('.', '\\.') + "'").test(ta) && new RegExp("MARKUP_FILES = \\{[^}]*'" + f.replace('.', '\\.') + "'").test(ta)), '0. данные 499 — в LIVE_DATA и MARKUP_FILES');
    const oc = fs.readFileSync(path.join(ROOT, 'tools/order_check.js'), 'utf8');
    check(/dogs499: (499|5\d\d)\b/.test(oc) && /adopt499: (499|5\d\d)\b/.test(oc), '0. LATE.dogs499 и LATE.adopt499 — не меньше 499');
    const dd = fs.readFileSync(path.join(ROOT, 'director277-data.js'), 'utf8');
    check(/fn:'dog499'/.test(dd) && /fn:'adopt499'/.test(dd) && /pendingClass277\.adopt499='answer'/.test(dd), '0. записи и окно 499 — строками в director277-data.js');
    check(/(Текущая сборка —|до неё) 499/.test(fs.readFileSync(path.join(ROOT, 'docs/CLAUDE-full.md'), 'utf8').split('\n## ')[0]), '0. 499 в верхней строке CLAUDE.md');
    check(/\['499',/.test(fs.readFileSync(path.join(ROOT, 'ui453-data.js'), 'utf8')), '0. строка 499 в whatsNew453');
  }
  const browser = await chromium.launch();
  try {
    // ---------- 1. Без флага — s побайтово как без файлов ----------
    {
      const run = async (index, country, age, pre) => {
        const { pg, ctx, errors } = await page(browser, { country, seed: 4991, flags: [], index, age, pre });
        const r = await ev(pg, (age) => {
          if (age === '18') { __adult({ age: 30 }); __dog(); }
          for (let i = 0; i < 12; i++) __month();
          try { petDetails('dog499'); } catch (e) {} const lab = __labels(); __close();
          delete s.savedAt; return { snap: SNAP(), lab };
        }, age);
        await ctx.close(); return { r, errors };
      };
      for (const [cc, age] of [['de', '18'], ['ru', '0']]) {
        const pre = "window.__pre499=1";
        const A = await run(NOFILES, cc, age, pre), B = await run(INDEX0, cc, age, pre + ';if(typeof adopt499Cfg!=="undefined")adopt499Cfg.share=1');
        check(!A.r.error && !B.r.error && A.r.snap === B.r.snap, '1. без флагов — s побайтово как без файлов (' + cc + ', старт ' + age + ', доля усыновления 1)', A.r.error || B.r.error || 'разные');
        check(JSON.stringify(A.r.lab) === JSON.stringify(B.r.lab), '1. без флага — карточка собаки прежняя (' + cc + ')', [A.r.lab, B.r.lab]);
        check(!A.errors.length && !B.errors.length, '1. без ошибок страницы (' + cc + ')', [A.errors, B.errors]);
      }
    }
    // ---------- 2. Собачий парк, знакомства, круг ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 4992 });
      const r = await ev(pg, () => {
        __adult({ age: 30 });
        const out = {}, d = __dog();
        petDetails(d.id); out.card = __labels(); __close();
        const cat = __dog({ id: 'cat499', kind: 'cat', name: 'Мотя', sex38: 'f' });
        petDetails(cat.id); out.catCard = __labels(); __close();
        dogMenu499(d.id); out.menu = __labels(); out.title = document.querySelector('#modal h2')?.textContent || '';
        const snap0 = SNAP(); render(); dogMenu499(d.id); petDetails(d.id); out.render = __diff(snap0, SNAP()).filter(x => !/decisionId24|ui05|savedAt/.test(x)); __close();
        // Math.random не тратится при окончании прогулки
        out.started = __park(d.id);
        const t = s.clock.tasks.find(x => x.kind === 'dogPark499'); out.hours = t?.hours;
        t.progress = t.duration; t.state = 'active';
        const stop = __rand(); finishTask(t); out.rand = stop();
        out.bond = d.bond; out.rec = s.log.find(e => /^(Собачий парк|Знакомство в собачьем парке) · /.test(e.title))?.title || '';
        // много прогулок — появляется круг собачников
        cfg499.meet.newP = [1, .8, .6, .4];
        for (let i = 0; i < 10; i++) { __park(d.id); __month(); }
        out.regs = regs499().length;
        const R = regs499()[0];
        out.circ = !!R && (R.circles19 || []).some(c => /^dogpark499:/.test(c.key));
        out.chip = R ? circleCats27527(R) : [];
        out.dogInfo = R?.dog499 || null;
        out.meets = s.log.filter(e => /^Знакомство в собачьем парке · /.test(e.title)).length;
        out.fit = s.health259?.fitness;
        dogMenu499(d.id); out.menu2 = __labels(); __close();
        out.bad = __bad();
        return out;
      });
      check(!r.error && r.card.includes('Собачий парк и прогулки'), '2. в карточке собаки — «Собачий парк и прогулки»', r.card || r);
      check(!r.error && !(r.catCard || []).includes('Собачий парк и прогулки'), '2. у кошки этого нет', r.catCard);
      check(!r.error && r.menu.some(l => /^Прогулка в собачьем парке/i.test(l)) && r.menu.some(l => /^Погулять с собакой вместе/i.test(l)) && r.menu.some(l => /^Дрессировка с инструктором/i.test(l)), '2. окно: прогулка, «погулять вместе», дрессировка', r.menu);
      check(!r.error && !r.render.length, '2. окно и отрисовка не пишут в s', r.render);
      check(!r.error && r.started && r.hours === 3, '2. прогулка — дело на 3 ч/нед.', r);
      check(!r.error && r.rand === 0, '2. конец прогулки не тратит Math.random', r);
      check(!r.error && r.bond > 50 && !!r.rec, '2. прогулка: привязанность растёт, запись в «Истории»', r);
      check(!r.error && r.regs >= 2 && r.circ && r.meets >= 2, '2. постоянные собачники — свой круг (circles19 dogpark499)', r);
      check(!r.error && (r.chip || []).includes('Собачники'), '2. чип «Собачники» в «Людях»', r.chip);
      check(!r.error && r.dogInfo && r.dogInfo.dog && r.dogInfo.breed, '2. у собачника своя собака', r.dogInfo);
      check(!r.error && r.menu2.some(l => /^Собачники района/i.test(l)), '2. в окне — «Собачники района · N»', r.menu2);
      check(!r.error && !(r.bad || []).length, '2. без NaN', r.bad);
      check(!errors.length, '2. без ошибок страницы', errors);
      await ctx.close();
    }
    // ---------- 3. Романтика на прогулке ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'fr', seed: 4993, gender: 'f' });
      const r = await ev(pg, () => {
        __adult({ age: 29 }); s.orientation = 'bi';
        const d = __dog(); cfg499.meet.newP = [1, 1, 1, 1]; cfg499.love.p = 1;
        const out = { sparks: 0, want: [], ages: [] };
        for (let i = 0; i < 8; i++) { __park(d.id); __month(); }
        for (const p of s.people.filter(p => p.dog499?.spark)) { out.sparks++; out.want.push(want87(p)); out.ages.push(p.age); out.compat = compatible(p); }
        out.txt = s.log.find(e => /^Знакомство в собачьем парке · /.test(e.title) && /понравились|ещё|большее/.test(e.text))?.text || '';
        // в паре — романтики нет
        const P = __person('Партнер', 80, 30, 'm'); P.cohabit = true;
        const before = s.people.filter(p => p.dog499?.spark).length;
        for (let i = 0; i < 4; i++) { __park(d.id); __month(); }
        out.after = s.people.filter(p => p.dog499?.spark).length - before;
        return out;
      });
      check(!r.error && r.sparks >= 1 && r.want.every(w => w > 0) && r.compat !== false, '3. на прогулке иногда романтика: интерес (want87 > 0), подходит по ориентации', r);
      check(!r.error && r.ages.every(a => a >= 21 && a <= 37), '3. романтика — с ровесником (±8 лет)', r.ages);
      check(!r.error && !!r.txt, '3. запись знакомства говорит о симпатии', r);
      check(!r.error && r.after === 0, '3. в паре — без романтики на прогулке', r);
      check(!errors.length, '3. без ошибок страницы', errors);
      await ctx.close();
    }
    // ---------- 4. Дрессировка, выставка, аджилити ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 4994 });
      const r = await ev(pg, () => {
        __adult({ age: 30 });
        const out = {}, d = __dog({ breed38: 'labrador' });
        out.prepaid = !!(prepaid27573.dogTrain499?.back) && prepaid27573.dogShow499?.back === false;
        dogMenu499(d.id); const lab = __labels().find(l => /^Дрессировка с инструктором/i.test(l)) || ''; __close();
        out.fee = trainFee499(); out.labFee = +lab.replace(/[^\d]/g, '');
        out.noShow = !__labels().some(l => /Выставка/i.test(l));
        const c0 = s.cash; forceRun276(() => startTrain499(d.id)); out.paid = Math.round(c0 - s.cash);
        out.task = s.clock.tasks.find(t => t.kind === 'dogTrain499')?.duration;
        const o0 = obey499(d);
        for (let i = 0; i < 3; i++) __month();
        out.obey = [o0, d.obey499]; out.trec = s.log.find(e => /^Дрессировка · /.test(e.title))?.text || '';
        d.obey499 = 36; // как после двух курсов
        dogMenu499(d.id); out.menu = __labels(); out.hint = [...document.querySelectorAll('#modal button')].map(b => b.textContent).find(t => /Выставка/i.test(t)) || ''; __close();
        const pS = eventP499('show', d), c1 = s.cash;
        dogMenu499(d.id); __click(/^Выставка собак/i); out.showPaid = Math.round(c1 - s.cash); __close();
        const st = s.clock.tasks.find(t => t.kind === 'dogShow499'); out.showTask = st ? { ok: st.ok499, ev: st.ev499 } : null; out.pS = pS;
        for (let i = 0; i < 2; i++) __month();
        out.srec = s.log.find(e => /^Выставка собак · /.test(e.title))?.text || '';
        out.awards = d.awards499 || 0;
        out.bad = __bad();
        return out;
      });
      check(!r.error && r.prepaid, '4. предоплата 27573: дрессировку вернут при отмене, взнос — нет', r);
      check(!r.error && r.fee > 0 && r.fee === r.labFee && r.paid === r.fee, '4. дрессировка: цена на кнопке = списание', r);
      check(!r.error && r.noShow, '4. невыученной собаке выставок нет', r);
      check(!r.error && r.task === 2 && r.obey[1] === r.obey[0] + 22 && /инструктором/.test(r.trec), '4. два месяца — послушание +22, запись', r);
      check(!r.error && r.menu.some(l => /^Выставка собак/i.test(l)) && /\d+%/.test(r.hint), '4. выученной — выставка с шансом на кнопке', r);
      check(!r.error && r.showTask && r.showPaid > 0 && r.showTask.ev === 'show', '4. выставка: взнос кнопкой, дело с исходом', r);
      check(!r.error && !!r.srec && (r.showTask.ok ? r.awards === 1 : r.awards === 0), '4. итог выставки = исход на кнопке', r);
      check(!r.error && !(r.bad || []).length, '4. без NaN', r.bad);
      check(!errors.length, '4. без ошибок страницы', errors);
      await ctx.close();
    }
    // ---------- 5. «Погулять с собакой вместе» — встреча 53 с итогом 277m ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 4995 });
      const r = await ev(pg, () => {
        __adult({ age: 30 });
        const out = {}, F = __person('Друг', 80, 31, 'f');
        out.noDog = meetingWhy53(F, 'dog499');
        meetingList255(F.id, false); out.listNo = __labels(); __close();
        const d = __dog();
        out.why = meetingWhy53(F, 'dog499');
        meetingList255(F.id, false); out.list = __labels(); __close();
        out.enum = Object.keys(meetingKinds53).includes('dog499');
        const R = Math.random; Math.random = () => .01; planMeeting53(F.id, 'dog499'); Math.random = R;
        const t = s.clock.tasks.find(x => x.kind === 'meeting53' && x.meeting53 === 'dog499'); out.t = t ? { dog: t.dog499, h: t.hours } : null;
        const b0 = d.bond; __month();
        out.bond = [b0, d.bond];
        out.rec = s.log.find(e => e.title === 'Погулять с собакой вместе')?.text || '';
        return out;
      });
      check(!r.error && r.noDog.length && !r.listNo.some(l => /Погулять с собакой/i.test(l)), '5. без собаки — ни встречи, ни кнопки', r);
      check(!r.error && !r.why.length && r.list.some(l => /^Погулять с собакой вместе/i.test(l)), '5. с собакой — «Погулять с собакой вместе» в дружеских встречах', r);
      check(!r.error && !r.enum, '5. новые виды встреч не в прежних списках (неперечисляемые)', r);
      check(!r.error && r.t && r.t.dog === 'dog499' && r.t.h === 2, '5. встреча помнит собаку', r);
      check(!r.error && r.bond[1] > r.bond[0] && /Рекс/.test(r.rec), '5. итог 277m — про прогулку с собакой, привязанность растёт', r);
      check(!errors.length, '5. без ошибок страницы', errors);
      await ctx.close();
    }
    // ---------- 6. Приёмный ребёнок ----------
    {
      const pre = 'window.__share499=1';
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 4996, age: '0', pre: "window.__pre=1" });
      // старт с долей 1: перезапуск жизни
      const r = await ev(pg, () => {
        const out = {};
        adopt499Cfg.share = 1;
        s = null; intro(); document.getElementById('country').value = 'ru'; document.getElementById('startAge').value = '0';
        Math.random = seeded269(77); start(); try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {} if ($('#modal').open) closeModal(); s.pending = []; s.clock.running = false;
        for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
        const z = s.adopt499; out.z = z ? { on: z.on, mo: z.mo, par: (z.par || []).length, plan: z.plan, known: z.known } : null;
        out.rec = s.log.find(e => e.title === 'Усыновление')?.text || '';
        const g = treeGraph90(); out.edges = g.edges.filter(e => e.b === 'player').map(e => e.kind);
        out.dossier = dossierBirthStory87(s.dossier87?.birth || {});
        // рассказывают в 7 лет
        __grow(7); s.adopt499.plan = { k: 'tell', age: 7 }; s.adopt499.q = null;
        try { activateHome(); } catch (e) {}
        out.home = homeParents298().length;
        __month(true);
        const inQ = (s.pending || []).some(q => q.type === 'adopt499') || (s.director277?.g?.held || []).some(h => h.q?.type === 'adopt499');
        out.queued = inQ;
        const q = { type: 'adopt499', k: 'tell', t: s.clock.ticks }; s.pending = [q];
        const a0 = homeParents298().map(p => p.inner?.affection || 0);
        resolvePending(); out.title = document.querySelector('#modal h2')?.textContent || ''; out.labels = __labels();
        __click(/^Обнять их/i);
        out.known = s.adopt499.known; out.src = s.adopt499.src; out.left = s.pending.length;
        out.aff = [a0, homeParents298().map(p => p.inner?.affection || 0)];
        out.truth = s.log.find(e => e.title === 'Правда об усыновлении')?.text || '';
        // второй раз сцена не приходит
        s.adopt499.plan = { k: 'tell', age: 7 }; __month(true);
        out.again = (s.pending || []).some(q => q.type === 'adopt499');
        out.bad = __bad();
        return out;
      });
      check(!r.error && r.z && r.z.on === 1 && r.z.par >= 1 && r.z.mo >= 1 && r.z.mo <= 11 && !r.z.known, '6. доля 1: герой с рождения приёмный, приёмные родители — те, кто есть', r);
      check(!r.error && /усыновили|дома малютки/.test(r.rec), '6. запись «Усыновление» при старте', r);
      check(!r.error && r.edges.includes('adopted') && !r.edges.includes('kin'), '6. в древе — связь «Усыновление» с родителями', r.edges);
      check(!r.error && /усыновили/.test(r.dossier), '6. в досье — строка об усыновлении', r.dossier);
      check(!r.error && r.queued, '6. в свой возраст — сцена в очередь (через шлюз)', r);
      check(!r.error && r.title === 'Правда об усыновлении' && r.labels.some(l => /^Обнять их/i.test(l)) && r.labels.length >= 3, '6. окно с вариантами', r);
      check(!r.error && r.known === 1 && r.src === 'tell' && /обняли/.test(r.truth), '6. ответ: знает правду, запись', r);
      check(!r.error && r.aff[1].every((x, i) => x >= r.aff[0][i]) && r.aff[1].some((x, i) => x > r.aff[0][i]), '6. «Обнять» — ближе к родителям', r.aff);
      check(!r.error && !r.again, '6. сцена — один раз', r);
      check(!r.error && !(r.bad || []).length, '6. без NaN', r.bad);
      check(!errors.length, '6. без ошибок страницы', errors);
      await ctx.close();
    }
    // ---------- 7. Тест ДНК открывает правду взрослому ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 4997, age: '18', pre: 'window.__x=1' });
      const r = await ev(pg, () => {
        const out = {};
        adopt499Cfg.share = 1; adopt499Cfg.adult.known = 0; adopt499Cfg.adult.tell = 0;
        s = null; intro(); document.getElementById('country').value = 'de'; document.getElementById('startAge').value = '18';
        Math.random = seeded269(88); start(); try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {} if ($('#modal').open) closeModal(); s.pending = []; s.clock.running = false;
        for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
        out.z = s.adopt499 ? { known: s.adopt499.known, plan: s.adopt499.plan } : null;
        __adult({ age: 30 });
        out.kin = dnaKin431();
        dnaTake431(); out.lines = __modal(); __close();
        out.dnaT = s.adopt499.dnaT;
        __month(true);
        out.queued = (s.pending || []).some(q => q.type === 'adopt499' && q.k === 'dna') || (s.director277?.g?.held || []).some(h => h.q?.type === 'adopt499');
        s.pending = [{ type: 'adopt499', k: 'dna', t: s.clock.ticks }]; resolvePending(); out.labels = __labels();
        __click(/^Попробовать найти родную семью/i); out.known = s.adopt499.known; out.search = !!s.adopt499.search;
        actionCatalog24(); out.act = (actionCatalog24() || []).some(a => a.id === 'adopt499');
        return out;
      });
      check(!r.error && r.z && !r.z.known && !r.z.plan, '7. старт с 18: так и не рассказали', r.z);
      check(!r.error && Array.isArray(r.kin) && !r.kin.length, '7. тест ДНК: родни по крови через приёмную семью нет', r.kin);
      check(!r.error && /по крови вы им не родня/.test(r.lines), '7. в итогах теста — совпадений с родителями нет', r.lines);
      check(!r.error && r.dnaT != null && r.queued, '7. после теста — сцена «Правда об усыновлении»', r);
      check(!r.error && r.labels.some(l => /^Позвонить родителям/i.test(l)) && r.known === 1 && r.search, '7. вариант «найти родную семью»', r);
      check(!r.error && r.act, '7. «Найти действие» → «Родная семья»', r);
      check(!errors.length, '7. без ошибок страницы', errors);
      await ctx.close();
    }
    // ---------- 8. Клички подобрышей ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 4998, flags: [...FLAGS, 'fix427'] });
      const r = await ev(pg, () => {
        __adult({ age: 30 });
        const out = {};
        const ok = placePet79({ id: 'f499', kind: 'cat', name: 'Мотя', sex38: 'm', months: 12 }, 'street', 0);
        const p = s.pets.find(x => x.command38 === 'placement79:f499');
        out.ok = ok; out.sex0 = p?.sex38;
        const it = decisionItems24().find(i => i?.ref?.kind === 'name499' && i.ref.id === p?.id); out.item = it ? it.title : '';
        // meet277 под webdriver без __fix427On заводит s.romance18 у любого окна с « · » (в живой игре 427 включён) — здесь он включён
        const snap0 = SNAP(); openDecision24('name499', p.id); out.render = __diff(snap0, SNAP()); out.title = document.querySelector('#modal h2')?.textContent || '';
        out.field = !!document.getElementById('petName499'); out.labels = __labels();
        document.getElementById('petName499').value = 'Мурка';
        __click(/^Сохранить кличку/i);
        out.name = p.name; out.sex = p.sex38; out.guess = typeof petNameSex3691 === 'function' ? petNameSex3691('Мурка') : null;
        out.rec = s.log.find(e => /^Новая кличка · /.test(e.title))?.text || '';
        out.after = decisionItems24().some(i => i?.ref?.kind === 'name499' && i.ref.id === p.id);
        // принёс ребёнок / любое животное с улицы: без ответа кличка остаётся
        const q = makePet291({ key: 'k499', kind: 'dog', owner: 'player', keeper: 'player', payer: 'player', source: 'street', months: 6 });
        out.second = decisionItems24().some(i => i?.ref?.kind === 'name499' && i.ref.id === q.id);
        const n0 = q.name; for (let i = 0; i < 5; i++) __month();
        out.kept = q.name === n0 && !decisionItems24().some(i => i?.ref?.kind === 'name499' && i.ref.id === q.id);
        // купленный питомец — без пункта
        const b = __dog({ id: 'buy499', source38: 'shelter' }); out.bought = decisionItems24().some(i => i?.ref?.id === 'buy499');
        return out;
      });
      check(!r.error && r.ok && /^Дать кличку · кот$/.test(r.item), '8. подобрыш — пункт «Дать кличку · вид»', r);
      check(!r.error && r.field && /^Кличка · /.test(r.title) && !r.render.length, '8. окно с полем клички, показ не пишет в s', r);
      check(!r.error && r.name === 'Мурка' && /Мурка/.test(r.rec) && !r.after, '8. своя кличка сохраняется, запись, пункт уходит', r);
      check(!r.error && r.sex === r.sex0 && r.sex === 'm', '8. ручная кличка не меняет хранимый пол (369.1)', r);
      check(!r.error && r.second && r.kept, '8. «принёс с улицы» — тоже пункт; без ответа кличка игры', r);
      check(!r.error && !r.bought, '8. купленному питомцу пункта нет', r);
      check(!errors.length, '8. без ошибок страницы', errors);
      await ctx.close();
    }
    // ---------- 9. Рецензия: включённые флаги не трогают неприёмную жизнь и жизнь без кликов ----------
    {
      const run = async (index, flags, pre, age) => {
        const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 4999, flags, index, age, pre });
        const r = await ev(pg, (age) => {
          if (age === '18') { __adult({ age: 30 }); __dog(); }
          const stop = __rand();
          for (let i = 0; i < 12; i++) __month();
          const n = stop();
          delete s.savedAt; delete s.dogs499; return { snap: SNAP(), n, adopt: s.adopt499 || null };
        }, age);
        await ctx.close(); return { r, errors };
      };
      for (const age of ['0', '18']) {
        const pre = 'window.__pre499=1';
        const A = await run(NOFILES, [], pre, age);
        const B = await run(INDEX0, FLAGS, pre + ';if(typeof adopt499Cfg!=="undefined")adopt499Cfg.share=0', age);
        check(!A.r.error && !B.r.error && !B.r.adopt && A.r.snap === B.r.snap && A.r.n === B.r.n, '9. с флагами: неприёмная жизнь без кликов — s и Math.random как без файлов (старт ' + age + ', без s.dogs499)', A.r.error || B.r.error || [A.r.n, B.r.n]);
        check(!A.errors.length && !B.errors.length, '9. без ошибок страницы (старт ' + age + ')', [A.errors, B.errors]);
      }
    }
    // ---------- 10. Рецензия: портрет приёмного героя не «в родителей» ----------
    {
      const one = async (flags) => {
        const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 49910, age: '0', flags, pre: 'if(typeof adopt499Cfg!=="undefined")adopt499Cfg.share=1' });
        const r = await ev(pg, () => ({ adopted: !!s.adopt499?.on, src: s.portrait33?.source, id: s.portrait33?.id, lineage: s.appearance49?.lineageHair || null, parents: portraitParents33(s).length, origins: s.origins,
          used: Object.values(s.visual49?.used || {}).reduce((a, b) => a + b, 0), holders: Object.keys(s.visual49?.holders || {}).length, holder: s.visual49?.holders?.player }));
        await ctx.close(); return { r, errors };
      };
      const off = await one([]), on = await one(FLAGS);
      check(!off.r.error && !off.r.adopted && off.r.src === 'family49', '10. без флага: портрет героя подобран «в родителей» (family49)', off.r);
      check(!on.r.error && on.r.adopted && on.r.src !== 'family49' && on.r.parents === 0 && Array.isArray(on.r.lineage) && !on.r.lineage.length, '10. приёмный герой: портрет без родителей, внешность не наследуется', on.r);
      check(!on.r.error && JSON.stringify(on.r.origins) === JSON.stringify(off.r.origins), '10. происхождение приёмного героя прежнее', [on.r.origins, off.r.origins]);
      check(!on.r.error && on.r.holder === on.r.id && (off.r.used !== off.r.holders || on.r.used === on.r.holders), '10. счёт выданных портретов (visual49) — без старого портрета героя', [on.r, off.r]);
      check(!off.errors.length && !on.errors.length, '10. без ошибок страницы', [off.errors, on.errors]);
    }
    // ---------- 11. Рецензия: тест ДНК приёмного видит своих детей, но не родню приёмных родителей ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 49911, age: '18', pre: 'if(typeof adopt499Cfg!=="undefined")adopt499Cfg.share=1' });
      const r = await ev(pg, () => {
        __adult({ age: 50 });
        const out = { adopted: !!s.adopt499?.on };
        const sib = s.people.find(p => ['Брат', 'Сестра'].includes(p.role)) || __person('Брат', 60, 48, 'm');
        sib.country = 'fr'; sib.alive = true;
        const kid = person('Ребенок', 24, 'f', 'de'); kid.role = 'Ребенок'; kid.bio27 = kid.bio27 || {}; kid.bio27.parents = ['player']; kid.country = 'fr'; kid.alive = true; s.people.push(kid);
        try { if (typeof ensureRelations === 'function') ensureRelations(); } catch (e) {}
        const L = dnaKin431();
        out.kid = L.includes(kid.id); out.sib = L.includes(sib.id);
        out.kidRel = kinRelation2757(kid); out.sibRel = kinRelation2757(sib) && { kind: kinRelation2757(sib).kind, u: kinRelation2757(sib).u };
        out.kidRel = out.kidRel && { kind: out.kidRel.kind, u: out.kidRel.u };
        return out;
      });
      check(!r.error && r.adopted && r.kid, '11. ДНК приёмного: свой ребёнок за границей — родня по крови', r);
      check(!r.error && !r.sib, '11. ДНК приёмного: брат по приёмной семье — не родня по крови', r);
      check(!errors.length, '11. без ошибок страницы', errors);
    }
    // ---------- 12. Рецензия: деньги дрессировки, итог при собаке не дома, прогулка в отъезде, «×» у клички ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 49912 });
      const r = await ev(pg, () => {
        __adult({ age: 30 });
        const out = {}, d = __dog();
        // отмена до начала — деньги вернут
        const c0 = s.cash; forceRun276(() => startTrain499(d.id));
        const t = s.clock.tasks.find(x => x.kind === 'dogTrain499'); out.state = t?.state; out.paid = Math.round(c0 - s.cash);
        const c1 = s.cash; cancelTask(t.id); __close(); out.back = Math.round(s.cash - c1);
        // оплаченная дрессировка доводится до итога, даже если в последний месяц собака не дома
        forceRun276(() => startTrain499(d.id)); const t2 = s.clock.tasks.find(x => x.kind === 'dogTrain499' && x.state !== 'cancelled');
        const o0 = obey499(d); t2.progress = t2.duration; t2.state = 'active'; d.away57 = true;
        s.clock.tasks = s.clock.tasks.filter(x => x !== t2); finishTask(t2); d.away57 = false;
        out.obey = [o0, d.obey499];
        // прогулка, а вы в отъезде — встречи и записи нет
        forceRun276(() => startPark499(d.id)); const t3 = s.clock.tasks.find(x => x.kind === 'dogPark499');
        t3.progress = t3.duration; t3.state = 'active'; s.clock.tasks = s.clock.tasks.filter(x => x !== t3);
        const keep = heroAway416, n0 = s.people.length, l0 = s.log.length, b0 = d.bond;
        heroAway416 = () => ({ why: 'trip', text: 'в поездке' });
        try { finishTask(t3); } finally { heroAway416 = keep; }
        out.away = { people: s.people.length - n0, log: s.log.length - l0, bond: d.bond - b0 };
        // «×» у пункта клички
        placePet79({ id: 'f4992', kind: 'dog', name: 'Шарик', sex38: 'm', months: 10 }, 'street', 0);
        const p = s.pets.find(x => x.command38 === 'placement79:f4992');
        out.item = decisionItems24().some(i => i?.ref?.kind === 'name499' && i.ref.id === p.id);
        out.dismiss = quickDismiss59('name499', p.id); __close();
        out.gone = !decisionItems24().some(i => i?.ref?.kind === 'name499' && i.ref.id === p.id);
        out.rec = s.dogs499?.nm?.[p.id]?.st; out.name = p.name;
        out.bad = __bad();
        return out;
      });
      check(!r.error && r.state === 'planned' && r.paid > 0 && r.back === r.paid, '12. дрессировка: отмена до начала — деньги вернули', r);
      check(!r.error && r.obey[1] === r.obey[0] + 22, '12. оплаченная дрессировка доводится до итога и при собаке не дома', r.obey);
      check(!r.error && !r.away.people && !r.away.log && !r.away.bond, '12. прогулка, а вы в отъезде — без встречи и записи', r.away);
      check(!r.error && r.item && r.dismiss && r.gone && r.rec === 'open' && r.name === 'Шарик', '12. «×» у клички: пункт уходит, кличка та же', r);
      check(!r.error && !(r.bad || []).length, '12. без NaN', r.bad);
      check(!errors.length, '12. без ошибок страницы', errors);
      await ctx.close();
    }
    // ---------- 13. Правка: окно с выбором — не раньше 6 лет; рассказали в 4–5 — запись, к теме вернётся с 10 ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 49913, age: '0', pre: 'if(typeof adopt499Cfg!=="undefined"){adopt499Cfg.share=1;adopt499Cfg.back.p=1;}' });
      const r = await ev(pg, () => {
        const out = { adopted: !!s.adopt499?.on };
        __grow(4); try { activateHome(); } catch (e) {}
        s.adopt499.plan = { k: 'tell', age: 4 }; s.adopt499.q = null;
        out.home = homeParents298().length;
        __month(true);
        out.queued = (s.pending || []).some(q => q.type === 'adopt499') || (s.director277?.g?.held || []).some(h => h.q?.type === 'adopt499');
        out.modal = $('#modal').open;
        out.known = s.adopt499.known; out.pick = s.adopt499.pick; out.back = s.adopt499.back ? { age: s.adopt499.back.age } : null;
        out.rec = s.log.find(e => e.title === 'Правда об усыновлении')?.text || '';
        // окно с «tell», дошедшее до показа маленькому (старое сохранение), — тоже только запись
        // до своего возраста возвращения — тихо
        __grow(9); __month(true); out.early = (s.pending || []).some(q => q.type === 'adopt499');
        __grow(s.adopt499.back.age);
        const inQ = () => (s.pending || []).some(q => q.type === 'adopt499' && q.k === 'back') || (s.director277?.g?.held || []).some(h => h.q?.type === 'adopt499');
        // в месяц, когда в очереди чужое окно, сцена ждёт следующего — до полугода
        for (let i = 0; i < 6 && !inQ(); i++) { s.pending = []; if (s.director277?.g?.held) s.director277.g.held = []; __month(true); }
        out.backQ = inQ();
        s.pending = [{ type: 'adopt499', k: 'back', t: s.clock.ticks }]; resolvePending();
        out.title = document.querySelector('#modal h2')?.textContent || ''; out.labels = __labels(); out.text = __modal();
        __click(/^Спросить про родную маму/i);
        out.done = s.adopt499.back.done; out.known2 = s.adopt499.known; out.src = s.adopt499.src;
        out.left = s.pending.length;
        __month(true); out.again = (s.pending || []).some(q => q.type === 'adopt499');
        out.bad = __bad();
        return out;
      });
      check(!r.error && r.adopted && r.home > 0 && !r.queued && !r.modal, '13. рассказали в 4 года — без окна', r);
      check(!r.error && r.known === 1 && r.pick === 'small' && /сказку/.test(r.rec), '13. только запись детским текстом, знает с детства', r);
      check(!r.error && r.back && r.back.age >= 10 && r.back.age <= 12 && !r.early, '13. к теме вернётся сам в 10–12 лет, не раньше', r);
      check(!r.error && r.backQ && r.title === 'Правда об усыновлении' && r.labels.some(l => /^Спросить про родную маму/i.test(l)) && /впервые спросили сами/.test(r.text), '13. с 10 лет — окно с вариантами', r);
      check(!r.error && r.done === 1 && r.known2 === 1 && r.src === 'tell' && !r.left && !r.again, '13. ответ закрывает тему, второй раз окна нет', r);
      check(!r.error && !(r.bad || []).length, '13. без NaN', r.bad);
      check(!errors.length, '13. без ошибок страницы', errors);
      await ctx.close();
    }
  } finally { await browser.close(); }
  console.log(`\nИтого: ${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
