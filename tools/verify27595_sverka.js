// Проверки сборки 275.95 «Сверка №16» (fixes27595-data.js, fixes27595.js и точечные правки 275.95).
//   node tools/verify27595_sverka.js          — с индексом цен 294
//   INF=off node tools/verify27595_sverka.js  — без индекса
//   BASE=1 — index.html без fixes27595*.js: проверки нового поведения падают (точечные правки старых файлов BASE не
//   выключает). ONLY=1,2 — только эти разделы.
// Разделы: 0 — подключение и тексты; 1 — «призраки» 339 после продолжения; 2 — бывший не «супруг»; 3 — 278 и хозяин жилья;
// 4 — служба 333: прогноз = факт, быт казённый; 5 — 338 усталость в прогнозе; 6 — 337; 7 — 338 главные кнопки;
// 8 — 334 арка; 9 — одна потеря работы; 10 — наследство ребёнка; 11 — 333 «Новости страны»; 12 — 334 удары;
// 13 — дальняя родня в записях; 14 — проверка xhigh (питомец на службе, банкрот, одна сцена о работе, «призраки»);
// 15 — продолжение за внучку.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ORD = require('./order_check');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEX0.replace(/<script src="fixes27595(-data)?\.js[^"]*"><\/script>/g, '') : INDEX0;
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const on = n => !ONLY || ONLY.has(String(n));
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));

async function page(browser, { country = 'de', gender = 'f', flags = {}, keepSave = false, seed = 27595 } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.addInitScript(([inf, flags]) => { if (inf === 'off') window.__inf294Off = true; for (const [k, v] of Object.entries(flags)) window[k] = v; }, [process.env.INF || '', flags]);
  await det.install(ctx, { seed });
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: INDEX, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(([country, gender]) => {
    for (const [k, v] of [['startAge', '18'], ['country', country], ['gender', gender]]) { const e = document.getElementById(k); if (!e) continue; e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); }
  }, [country, gender]);
  await det.beforeBirth(pg, { seed });
  await pg.click('text=Родиться');
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock&&!document.querySelector('#country')");
  await det.afterBirth(pg);
  await pg.evaluate(keepSave => {
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    if (!keepSave) { window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {}; }
    window.__close = () => { let g = 0; while ($('#modal').open && g++ < 5) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; } if (s.director277) { s.director277.y = null; s.director277.sk = []; } };
    window.__month = n => { for (let i = 0; i < (n || 1) && !s.dead; i++) { s.pending = []; if ($('#modal').open) closeModal(); s.clock.running = false; advanceMonth(); if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } } } s.pending = []; if ($('#modal').open) closeModal(); };
    window.__adult = (age = 35) => {
      const d = age - s.age; s.age = age; s.birthYear = s.year - age; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d;
      s.job = generateJob(); s.job.salary = Math.round(c().wage * 1.5); s.cash = c().cost * 4; s.workHours = 40; s.illness = null;
      __close();
    };
    window.__person = (role, age, gender, bond = 60) => { const p = person(role, age, gender, s.country); p.city18 = residenceCity(); s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.age = age; p.gender = gender; p.bond = bond; p.alive = true; return p; };
  }, keepSave);
  return { pg, ctx, errors };
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без fixes27595*.js' : 'код: fixes27595*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 0. Подключение, тексты ----------
    if (on(0)) {
      const order = ORD.scripts(INDEX0);
      const k339 = order.indexOf('kin339.js'), d = order.indexOf('fixes27595-data.js'), j = order.indexOf('fixes27595.js'), q = order.indexOf('fixes27590-data.js'), f = order.indexOf('forks306.js');
      check(d > k339 && j === d + 1 && q > j && f > q && ORD.tail(order, k339, q), '0. fixes27595-data.js, fixes27595.js — после kin339.js, перед fixes27590*.js и forks306.js', order.slice(k339, q + 1));
      const off = JSON.parse(D('offline-assets.json'));
      check(['fixes27595-data.js', 'fixes27595.js'].every(x => off.includes(x)) && JSON.stringify([...off].sort()) === JSON.stringify(off) && !/\n./.test(D('offline-assets.json').trim()), '0. offline-assets.json: оба файла, по алфавиту, одна строка');
      check(/life-offline-317\.(9[8-9]|1\d\d|[2-9]\d\d)/.test(D('offline-worker.js')), '0. кэш life-offline-317.98');
      check(/director277-data\.js\?v=317\.(9[8-9]|\d{3})/.test(INDEX0), '0. director277-data.js ?v=317.98 или новее'); /* 340: и после следующих сборок */
      for (const x of ['fixes27595-data.js', 'fixes27595.js', 'kin339.js', 'kin339-data.js', 'career337.js', 'career337-data.js', 'elder338.js', 'remote336.js', 'news333.js', 'fate334.js', 'fate334-data.js', 'where278.js'])
        check(new RegExp('<script src="' + x.replace(/\./g, '\\.') + '\\?v=(27595|3[5-9]\\d|[4-9]\\d\\d)"') /* 358: или новее */.test(INDEX0), '0. ?v=27595 у ' + x);
      check(/'fixes27595-data\.js'/.test(D('tools/text_audit.py')), '0. fixes27595-data.js — в LIVE_DATA text_audit');
      const src = D('fixes27595.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(!/Math\.random\s*\(/.test(src) && !/\(\?<[!=]/.test(src), '0. новый код случайных чисел игры не бросает, без lookbehind');
      check(/275\.95/.test(D('CLAUDE.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-27595.txt')), '0. CLAUDE.md и CHANGES-27595.txt');
      // тексты
      const c37 = D('career337-data.js');
      check(!/back:'Закрыть'/.test(c37) && /back:\{title:'Место ждёт/.test(c37) && /close:'Закрыть'/.test(c37), 'C1. career337T: один ключ back (сцена), «Закрыть» — close');
      check(/h2:'hide'/.test(D('remote336.js').match(/function card336[\s\S]{0,300}/)[0]), 'C5. карточки 336 — заголовок один раз (h2:hide)');
      check(/Спросить руководителя/.test(D('remote336.js')), 'C6. виза удалённой работы: «Спросить руководителя» кнопкой-исправлением');
      const k39 = D('kin339-data.js');
      check(/tr:'Курбан-байрам'/.test(k39) && /eg:'Праздник Ид'/.test(k39) && /calmHint:\{baby:/.test(k39) && /ухаживает \{l\} — \{N\}/.test(k39) && /textWed:/.test(k39), 'C10, мелкие 339: праздник, подсказка по новости, своя свадьба, порядок «тётя — Имя»');
      check(/lawsuit:'на вас подали в суд'/.test(D('fate334-data.js')) && /helped1:/.test(D('fate334-data.js')), 'D4, мелкие 334: «на вас подали в суд», «Рядом был …»');
      check(/визой удалённой работы/.test(D('remote336-data.js')), 'мелкие 336: «виза удалённой работы» в налогах');
      check(/Узнали ближе семью партнёра/.test(D('director277-data.js')), 'мелкие 339: итоги года без «Познакомились» у давней пары');
      check(/наличных в нём почти не было/.test(D('incidents56.js')), 'D мелкое: кража кошелька без «0 ₽»');
    }

    // ---------- 1. «Призраки» 339 после продолжения ----------
    if (on(1)) {
      const { pg, ctx, errors } = await page(browser, { country: 'pl', flags: { __kin339On: 1 }, keepSave: true });
      const R = await ev(pg, async () => {
        const N = 30; s.age += N; s.year += N; s.birthYear = s.year - s.age; s.clock.ticks += N * 12; for (const p of s.people) p.age += N;
        const sib = s.people.filter(p => ['Брат', 'Сестра'].includes(p.role)).map(p => p.id);
        s.people = s.people.filter(p => !sib.includes(p.id)); for (const p of s.people) if (p.bio27) p.bio27.children = p.bio27.children.filter(id => !sib.includes(id));
        delete s.siblings274;
        const sp = person('Партнер', s.age + 1, 'm', s.country); sp.city18 = residenceCity(); sp.married = true; sp.cohabit = true; sp.role = 'Партнер'; s.people.push(sp); try { enrichPerson(sp); } catch (e) {}
        familyState27();
        const k = person('Ребенок', 20, 'f', s.country); k.city18 = residenceCity(); s.people.push(k); familyState27(); k.bio27.parents = ['player', sp.id]; if (sp.bio27) sp.bio27.children.push(k.id); k.role = 'Ребенок';
        for (let i = 0; i < 3; i++) { s.pending = []; advanceMonth(); s.pending = []; if ($('#modal').open) closeModal(); }
        s.dead = true; s.ending = 'x'; log('Последняя запись', s.ending, 'Конец', true); try { estateObserve58(); } catch (e) {}
        try { save(); } catch (e) {} if (typeof flushSave264 === 'function') flushSave264(); if (window.store304 && store304.idle) await store304.idle();
        const ok = continueAs274(k.id);
        const Dd = s.people.find(p => p.id === s.continuedFrom274?.id);
        const gps = new Set(Dd?.bio27?.parents || []);
        const before = new Set(s.people.map(p => p.id));
        for (let i = 0; i < 4; i++) { s.pending = []; advanceMonth(); s.pending = []; if ($('#modal').open) closeModal(); }
        const ghosts = s.people.filter(p => !before.has(p.id) && (p.bio27?.parents || []).some(id => gps.has(id)) && p !== Dd).map(p => p.name);
        // Старое продолжение: «призрак», заведённый прежней сборкой, — шаг открытия его снимает.
        let removed = null;
        if (typeof ghost95 === 'function' && gps.size) {
          const g = person('Родственник', 50, 'f', s.country); g.city18 = residenceCity(); s.people.push(g); try { enrichPerson(g); } catch (e) {}
          g.bio27 = { parents: [...gps], children: [], history: [] };
          for (const id of gps) { const P = s.people.find(p => p.id === id); if (P?.bio27) P.bio27.children.push(g.id); }
          s.kin339 ??= {}; (s.kin339.auIds ??= []).push(g.id);
          if (s.fix27595) { delete s.fix27595.ghost; delete s.fix27595.ghost2; }
          const n = ghost95();
          removed = { n, gone: !s.people.some(p => p.id === g.id), kids: s.people.every(p => !(p.bio27?.children || []).includes(g.id)) };
        }
        return { ok, gps: gps.size, ghosts, removed };
      }).catch(e => ({ error: String(e) }));
      check(R && R.ok && R.gps > 0 && Array.isArray(R.ghosts) && R.ghosts.length === 0, 'A2. после продолжения у умершей героини (единственного ребёнка) не появляются братья и сёстры', R);
      check(BASE || (R && R.removed && R.removed.n > 0 && R.removed.gone && R.removed.kids), 'A2. старое продолжение: «призрак» снимается шагом открытия', R && R.removed);
      check(!errors.length, '1. без ошибок', errors);
      await ctx.close();
    }

    // ---------- 2. Бывший — не «супруг» ----------
    if (on(2)) {
      const { pg, ctx, errors } = await page(browser, { country: 'de' });
      const R = await ev(pg, () => {
        __adult(40);
        const P = __person('Партнер', 41, 'm', 70); P.married = true; P.cohabit = true; try { familyState27(); } catch (e) {}
        try { updateAging58(P); } catch (e) {}
        const was = P.aging58?.lastSpouse58;
        P.role = 'Бывший партнер'; P.married = false; P.divorced = true; P.cohabit = false;
        try { endPair27579(P, 'divorce'); } catch (e) {}
        const after = P.aging58?.lastSpouse58;
        const g = kinGraph274(s), link = g.partners.get('player')?.get(P.id);
        // Старое сохранение: бывший с lastSpouse58 = 'player' — древо и шаг открытия.
        P.aging58.lastSpouse58 = 'player';
        const g2 = kinGraph274(s), link2 = g2.partners.get('player')?.get(P.id);
        if (typeof exFix95 === 'function') exFix95();
        return { was, after, link, link2, fixed: P.aging58.lastSpouse58 };
      });
      check(R && R.was === 'player' && R.after !== 'player', 'A3. после расставания aging58.lastSpouse58 бывшего — не «вы»', R);
      check(R && R.link && R.link.status === 'former' && R.link2 && R.link2.status === 'former', 'A3. древо 274: бывший — «бывший», не вдовец', R);
      check(R && R.fixed !== 'player', 'A3. старое сохранение: шаг открытия снимает «вы» у бывшего', R);
      check(!errors.length, '2. без ошибок', errors);
      await ctx.close();
    }

    // ---------- 3. 278: хозяин жилья в отъезде не «пропадает» ----------
    if (on(3)) {
      const { pg, ctx, errors } = await page(browser, { country: 'de' });
      const R = await ev(pg, () => {
        __adult(24);
        const M = s.people.find(p => p.role === 'Мать' && p.alive) || __person('Мать', 52, 'f', 70);
        M.country = s.country; M.city18 = residenceCity();
        try { activateHome(); } catch (e) {}
        Object.assign(s.housing, { mode: 'parents', occupant: M.id, active: true, city: residenceCity(), country: s.country });
        const kb = busy278; window.busy278 = p => p && p.id === M.id ? 'в больнице' : '';
        const n0 = s.log.length;
        try { for (let i = 0; i < 4; i++) { try { circleInvite48(); } catch (e) {} } } finally { window.busy278 = kb; }
        const bad = s.log.slice(0, s.log.length - n0).some(e => e.title === 'Жилищная договоренность закончилась');
        // Журнал 278: отъезд хозяина снимается месяцем.
        const T = s.clock.ticks;
        s.where278 ??= { list: [] }; s.where278.list = [{ id: M.id, k: 'vac', a: T + 1, b: T + 2, cc: s.country, city: M.city18 }];
        __month(1);
        const left = (s.where278.list || []).filter(e => e.id === M.id).length;
        return { mode: s.housing.mode, occ: s.housing.occupant === M.id, bad, left };
      });
      check(R && R.mode === 'parents' && R.occ && !R.bad, 'B1. мама в больнице: выбор коллеги не выселяет героя («Жилищная договоренность закончилась» нет)', R);
      check(BASE || R && R.left === 0, 'B1. отъезды журнала 278 у хозяина жилья снимаются', R);
      check(!errors.length, '3. без ошибок', errors);
      await ctx.close();
    }

    // ---------- 4. Служба 333: прогноз = факт, быт казённый ----------
    if (on(4)) {
      for (const sc of ['parents', 'rent', 'rent-job']) {
        const { pg, ctx, errors } = await page(browser, { country: 'ru', gender: 'm', flags: { __news333Def: 'life' } });
        const R = await ev(pg, sc => {
          if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0;
          __adult(19); if (sc !== 'rent-job') { s.job = null; s.workHours = 0; }
          if (sc === 'parents') {
            const M = s.people.find(p => p.role === 'Мать' && p.alive) || __person('Мать', 45, 'f', 70);
            M.country = s.country; M.city18 = residenceCity(); M.privateCash = c().cost * 2;
            try { activateHome(); } catch (e) {}
            Object.assign(s.housing, { mode: 'parents', occupant: M.id, active: true, city: residenceCity(), country: s.country });
          } else { try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {} __close(); }
          s.cash = c().cost * (sc === 'rent-job' ? 1 : .2); // с работой — образ жизни 282 тратит заметно (P2-1)
          if (s.inf294) s.inf294.dep = false; // проценты по вкладу monthlyBudget не видит (294.1) — не мешают сравнению
          const st = st333(), T = s.clock.ticks;
          st.dr = { serve: { k: 'x', t0: T + 1, m: 6, cc: s.country, pay: .3, part: 0, until: T }, paid: null };
          s.pending = []; s.clock.running = false;
          const F = forecast27514(4);
          const fact = [], rows = [], frees = [], deltas = [];
          const rand = Math.random; Math.random = () => .1 + .89 * rand();
          try {
            for (let k = 0; k < 4; k++) {
              const b = monthlyBudget(), c0 = s.cash;
              const L = at27514(1, lines27514);
              rows.push({ food: (L.out.find(l => l.id === 'food') || {}).v || 0, bills: (L.out.find(l => l.id === 'bills') || {}).v || 0, pay: (L.inc.find(l => l.id === 'draft333') || {}).v || 0 });
              s.pending = []; if ($('#modal').open) closeModal(); s.clock.running = false; advanceMonth(); s.pending = []; if ($('#modal').open) closeModal();
              fact.push(s.cash); frees.push(Math.round(b.free)); deltas.push(Math.round(s.cash - c0));
            }
          } finally { Math.random = rand; }
          const logs = s.log.slice(0, 30).map(e => e.title);
          return { diffs: F.map((f, i) => Math.round(f.cash - fact[i])), notes: F.map(f => (f.notes || []).join('; ')), rows, frees, deltas, poor: logs.includes('Бюджета на питание не хватает') };
        }, sc);
        const tol = 2;
        check(R && Array.isArray(R.diffs) && R.diffs.every(d => Math.abs(d) <= tol), 'B2. служба (' + sc + '): прогноз = факт при малых деньгах', R);
        check(BASE || R && R.rows && R.rows.every(r => r.food < .5 && r.bills < .5 && r.pay > 0), 'D3. служба (' + sc + '): еды и бытовых счетов нет, довольствие — строкой', R && R.rows);
        check(BASE || R && R.frees && R.frees.slice(1).every((f, i) => Math.abs(f - R.deltas[i + 1]) <= tol), 'D3. служба (' + sc + '): monthlyBudget = месяц', R && [R.frees, R.deltas]);
        check(BASE || R && !R.poor, 'D3. служба (' + sc + '): «Бюджета на питание не хватает» нет', R && R.poor);
        check(BASE || R && R.notes && !R.notes.some(n => /отпуск за свой счёт/.test(n)), 'B4. прогноз на службе — без «отпуск за свой счёт»', R && R.notes);
        check(!errors.length, '4. без ошибок (' + sc + ')', errors);
        await ctx.close();
      }
    }

    // ---------- 5. 338: усталость второго родителя видна прогнозу ----------
    if (on(5)) {
      const { pg, ctx, errors } = await page(browser, { country: 'nl', flags: { __elder338On: 1 } });
      const R = await ev(pg, () => {
        __adult(50);
        if (typeof st338 === 'function') st338();
        s.elder338 ??= {}; s.elder338.sp ??= {};
        const M = __person('Мать', 82, 'f'), F = __person('Отец', 84, 'm');
        M.aging58 = { sp338: 3 }; s.elder338.sp[M.id] = { sid: F.id, m: 17, tired: 0, t0: s.clock.ticks - 17 };
        // P3-4: s.elder338 не пишется — запись в tired ловит ловушка.
        const w = s.elder338.sp[M.id]; let writes = 0, val = 0;
        Object.defineProperty(w, 'tired', { get() { return val; }, set(v) { writes++; val = v; }, enumerable: true, configurable: true });
        const rd = () => (typeof st338r === 'function' ? st338r() : s.elder338).sp[M.id].tired;
        const a1 = at27514(1, rd), a2 = at27514(2, rd), after = rd();
        return { a1, a2, after, writes };
      });
      check(R && !R.a1 && R.a2 && !R.after, 'B3. прогноз видит, что второй родитель устанет через месяц (тот же счётчик), состояние не меняется', R);
      check(BASE || R && R.writes === 0, 'P3-4. прогноз усталости 338 не пишет в s.elder338', R);
      check(!errors.length, '5. без ошибок', errors);
      await ctx.close();
    }

    // ---------- 6. 337 ----------
    if (on(6)) {
      const { pg, ctx, errors } = await page(browser, { country: 'de', flags: { __career337On: 1 } });
      const R = await ev(pg, () => {
        __adult(35);
        const out = { y18: yrs337(18), y30: yrs337(30), y24: yrs337(24), y9: yrs337(9) };
        // «Место ждёт, но не то» — работа уже другая: окно не приходит.
        const fam = family54(); fam.leaves = fam.leaves || [];
        fam.leaves.push({ id: 'lv95', person: 'player', started: s.clock.ticks - 14, ends: s.clock.ticks - 1, status: 'ended', ended: s.clock.ticks - 1 });
        s.pending = [{ type: 'back337', leave: 'lv95', since: s.clock.ticks, jk: 'другая работа' }];
        openWin337(s.pending[0]);
        out.backOpen = $('#modal').open; __close();
        // «Первое собеседование» — раз за перерыв.
        s.job = null; const z = st337(); z.gm = { from: s.clock.ticks - 20, n: 20, m: 20 };
        const x = path16(); x.jobApplications = x.jobApplications || [];
        const app = n => ({ id: 'a95' + n, status: 'interview', v299: 1, g337: { m: 20, why: 'quit', cut: .05, src: 'gap' }, vacancy: { title: 'Работа ' + n, employer: 'Фирма' } });
        x.jobApplications.push(app(1), app(2));
        s.pending = []; scenes337(z, s.clock.ticks); const n1 = s.pending.filter(q => q.type === 'iv337').length;
        s.pending = []; scenes337(z, s.clock.ticks + 1); const n2 = s.pending.filter(q => q.type === 'iv337').length;
        out.iv = [n1, n2];
        // «Перерыв в работе» — кнопка «Закрыть», не «[object Object]».
        try { gapMenu337(); } catch (e) { out.gapErr = String(e); }
        out.gapTxt = $('#modal').open ? $('#modal').textContent : ''; __close();
        // «Отшутиться» не выше «Рассказать честно».
        let worse = 0; for (let i = 0; i < 40; i++) { const c = ivChances337({ id: 'j' + i, pi299: .3 + i / 100, g337: { m: 14, why: 'quit' }, vacancy: {} }); if (c.joke > c.honest) worse++; }
        out.worse = worse;
        return out;
      });
      check(R && R.y18 === 'полтора года' && R.y30 === '2,5 года' && /^2 года$/.test(R.y24) && R.y9 === '9 мес.', 'мелкие 337: «полтора года», «2,5 года»', R);
      check(R && R.backOpen === false, 'B5. «Место ждёт, но не то» о прежней работе не приходит', R);
      check(R && R.iv && R.iv[0] === 1 && R.iv[1] === 0, 'A. «Первое собеседование за …» — раз за перерыв', R && R.iv);
      check(R && !/object Object/.test(R.gapTxt || ''), 'C1. «Перерыв в работе»: нет «[object Object]»', R && (R.gapTxt || '').slice(0, 400));
      check(R && R.worse === 0, 'мелкие 337: «Отшутиться» не выше «Рассказать честно»', R && R.worse);
      check(!errors.length, '6. без ошибок', errors);
      await ctx.close();
    }

    // ---------- 7. 338: главные кнопки рабочие и текст сцены на месте ----------
    if (on(7)) {
      const { pg, ctx, errors } = await page(browser, { country: 'nl', flags: { __elder338On: 1 } });
      const R = await ev(pg, () => {
        __adult(50);
        show338('Стало намного тяжелее · Мама', 'ТЕКСТ СЦЕНЫ 95', [
          { label: 'Серая', disabled: true, why: 'нельзя', fn: () => {} },
          { label: 'Помощница · ' + money(1500) + '/мес.', fn: () => {} },
          { label: 'Потом', fn: () => {} }]);
        const d = $('#modal');
        const main = [...d.querySelectorAll('.main273 button')].map(b => ({ t: b.textContent.trim(), d: b.disabled }));
        const out = { txt: /ТЕКСТ СЦЕНЫ 95/.test(d.textContent), main };
        __close();
        return out;
      });
      check(R && R.txt, 'C2. окно 338: текст сцены на месте (подпись с неразрывным пробелом узнаётся)', R);
      check(R && R.main.length >= 1 && R.main.every(b => !b.d) && /^Помощница/.test(R.main[0].t), 'C2. главные — рабочие, первая — «Помощница · …»', R && R.main);
      check(!errors.length, '7. без ошибок', errors);
      await ctx.close();
    }

    // ---------- 8. 334: кто был рядом ----------
    if (on(8)) {
      const { pg, ctx, errors } = await page(browser, { country: 'de', flags: { __fate334On: 1, __elder338On: 1 } });
      const R = await ev(pg, () => {
        __adult(46);
        const city = residenceCity();
        const M = __person('Мать', 74, 'f', 70), F = __person('Отец', 76, 'm', 70), Fr = __person('Друг', 46, 'm', 80);
        for (const p of [M, F]) { p.city18 = city; p.country = s.country; }
        try { familyState27(); } catch (e) {}
        M.bio27 ??= {}; F.bio27 ??= {};
        const u = { id: 'u95', a: M.id, b: F.id, status: 'together', since: 1, legacy: true, married270: 1 }; (s.family27.unions ||= []).push(u); M.npcMarried54 = F.npcMarried54 = true;
        const z = st334(), T = s.clock.ticks;
        Fr.contactTick05 = T - 2;
        const A = { n: 95, g: 'family', src: 'family', who: M.id, t0: T - 8, until: T, at: [], i: 0, m: 1, what: 'заболела мама', p0: null, help: {}, no: {}, came: {}, cameBy: [], picks: [], wait: 0, more: 0 };
        z.arc = A;
        const absent = absent334(A, T).map(p => p.name);
        endArc334(z, A, T);
        const e = s.log.find(x => /^Тот год, когда/.test(x.title));
        return { absent, F: F.name, Fr: Fr.name, text: e ? e.text : '', done: z.done.at(-1) };
      });
      check(R && R.text && !new RegExp(R.F.split(' ')[0] + ' так и не появил').test(R.text) && /Рядом был/.test(R.text), 'C3. второй родитель, который рядом с больной, — «рядом», а не «так и не появился»', R);
      check(R && R.absent && !R.absent.includes(R.Fr), 'C4. с кем встречались за это время — не «так и не появился»', R);
      check(!errors.length, '8. без ошибок', errors);
      await ctx.close();
    }

    // ---------- 9. Одна потеря работы — одна цепочка окон ----------
    if (on(9)) {
      const { pg, ctx, errors } = await page(browser, { country: 'de', flags: { __fate334On: 1, __career337On: 1, __elder338On: 1 } });
      const R = await ev(pg, () => {
        __adult(48); s.job = null;
        const z = st334(), T = s.clock.ticks;
        z.arc = { n: 9, g: 'work', src: 'job', t0: T - 1, until: T + 10, at: [T + 1], i: 0, help: {}, no: {}, came: {}, cameBy: [], picks: [] };
        s.pending = [{ type: 'arc334', n: 9, i: 0, since: T }, { type: 'lost337', end: T - 1, since: T }, { type: 'cv337', from: T - 2, since: T }];
        if (typeof lostWin95 === 'function') lostWin95();
        const types = s.pending.map(q => q.type);
        const b338 = typeof busy338 === 'function' ? busy338() : null;
        return { types, b338 };
      });
      check(R && R.types.includes('arc334') && !R.types.includes('lost337') && !R.types.includes('cv337'), 'C7. при арке 334 о работе — без «Новая работа в 47», «Пауза в резюме» ждёт', R);
      check(R && R.b338 === true, 'C7. 338 ждёт окна 334', R);
      check(!errors.length, '9. без ошибок', errors);
      await ctx.close();
    }

    // ---------- 10. Наследство ребёнка хранит опекун ----------
    if (on(10)) {
      const { pg, ctx, errors } = await page(browser, { country: 'pl' });
      const R = await ev(pg, () => {
        s.age = 9;
        const A = __person('Родственник', 40, 'm', 90), B = __person('Родственник', 45, 'm', 40);
        s.family17 ??= {}; s.family17.care136 = { caregiverId: B.id, kind: 'relative', tick: s.clock.ticks };
        for (const p of s.people) if (['Мать', 'Отец'].includes(p.role)) p.alive = false;
        const g = estateGuardian270({ person: 'xx' });
        return { g: g && g.id, B: B.id };
      });
      check(R && R.g === R.B, 'C8. наследство ребёнка хранит опекун (care136), а не самый близкий', R);
      check(!errors.length, '10. без ошибок', errors);
      await ctx.close();
    }

    // ---------- 11. 333 «Новости страны» ----------
    if (on(11)) {
      const { pg, ctx, errors } = await page(browser, { country: 'de', flags: { __news333Def: 'life' } });
      const R = await ev(pg, () => {
        __adult(30);
        const law = real333('de').filter(e => e.src === 'real' && /^d\|/.test(e.id));
        newsMenu333('de');
        const txt = $('#modal').textContent; __close();
        // Повестка в Турции: «Заплатить вместо службы» — второй главной.
        let main = null;
        try {
          s.country = 'tr'; const st = st333(), T = s.clock.ticks;
          st.dr = { plan: { k: 'x', t0: T + 2, m: 6, cc: 'tr', pay: .2, part: 0, buy: .3, until: T + 1 } };
          s.cash = c().cost * 5;
          const v = drWin333(); main = v && v.card.build().main;
        } catch (e) { main = String(e); }
        return { yo: law.length && law.every(e => e.yo === 1), jan: /январь 20(0|1|2)\d[^0-9]{0,3}Однополые/.test(txt) || /январь 2017/.test(txt), main };
      });
      check(R && R.yo && !R.jan, 'C9. законы из годовых таблиц — только год (не «январь 2017»)', R);
      check(R && Array.isArray(R.main) && R.main.length === 2 && /^Заплатить вместо службы/.test(R.main[1]), 'мелкие 333: в Турции «Заплатить вместо службы» — второй главной', R && R.main);
      check(!errors.length, '11. без ошибок', errors);
      await ctx.close();
    }

    // ---------- 12. 334: удары ----------
    if (on(12)) {
      const { pg, ctx, errors } = await page(browser, { country: 'nl', flags: { __fate334On: 1 } });
      const R = await ev(pg, () => {
        __adult(40);
        const z = st334(), T = s.clock.ticks, out = {};
        out.grp = groupOf334.work;
        z.own = [{ n: 1, t: T - 10, k: 'lawsuit', g: 'money' }, { n: 2, t: T - 30, k: 'bankrupt', g: 'work' }];
        out.cats = cats334().map(x => x[0]);
        // Банкрот — не работодатель.
        const x = path16(); makeVacancies16(); const v = (x.vacancies || [])[0];
        if (v) { s.fix27595 ??= {}; s.fix27595.bk = [{ n: v.employer, cc: v.country || s.country, city: '', t: T }]; makeVacancies16(); out.bk = (x.vacancies || []).filter(w => w.employer === v.employer).length; }
        // Иск дважды подряд — разные тексты.
        z.own = []; z.arc = null; z.win = null; z.last = -999;
        const L = T334.blow.lawsuit.text;
        const base = (t) => L[Math.floor(h334('lt|' + t) * L.length) % L.length];
        let t1 = T, t2 = T + 1; while (base(t2) !== base(t1) && t2 < T + 400) t2++;
        ownBlow334(z, t1, 'lawsuit'); const a = s.log[0].text; z.arc = null; z.win = null;
        ownBlow334(z, t2, 'lawsuit'); const b = s.log[0].text;
        out.same = a.slice(0, 40) === b.slice(0, 40);
        out.names = names95_334([{ name: 'Лео Ван', gender: 'm' }, { name: 'Лео Бак', gender: 'm' }, { name: 'Анна Ко', gender: 'f' }]);
        return out;
      });
      check(R && R.grp === 'work', 'D2. банкротство — группа «работа»', R);
      check(R && R.cats && !R.cats.includes('lawsuit') && !R.cats.includes('work'), 'D6. тот же вид удара — не раньше чем через 10 лет', R && R.cats);
      check(R && R.bk === 0, 'D1. вакансий обанкротившегося работодателя нет', R);
      check(R && R.same === false, 'D6. иск два раза подряд — разные тексты', R);
      check(R && Array.isArray(R.names) && R.names[0] === 'Лео Ван' && R.names[2] === 'Анна', 'D4. одинаковые личные имена — полностью', R && R.names);
      check(!errors.length, '12. без ошибок', errors);
      await ctx.close();
    }

    // ---------- 14. Проверка xhigh: питомец на службе, банкрот в фоновом поиске, одна сцена о работе, «призраки» ----------
    if (on(14)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', gender: 'm', flags: { __news333Def: 'life', __kin339On: 1 } });
      const R = await ev(pg, () => {
        if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0;
        __adult(19); s.job = null; s.workHours = 0;
        const out = {};
        // P2-2: собака мамы на службе — уход оплачивает мама.
        const M = s.people.find(p => p.role === 'Мать' && p.alive) || __person('Мать', 45, 'f', 70);
        M.country = s.country; M.city18 = residenceCity(); M.privateCash = c().cost * 2;
        try { activateHome(); } catch (e) {}
        Object.assign(s.housing, { mode: 'parents', occupant: M.id, active: true, city: residenceCity(), country: s.country });
        s.cash = c().cost;
        const pet = makePet291({ key: 'x95', kind: 'dog', owner: M.id, keeper: M.id, payer: M.id, source: 'shop' });
        const st = st333(), T = s.clock.ticks;
        st.dr = { serve: { k: 'x', t0: T + 1, m: 3, cc: s.country, pay: .3, part: 0, until: T }, paid: null };
        const pets = [];
        for (let k = 0; k < 3; k++) { __month(1); const p = s.pets.find(x => x.id === pet.id); pets.push({ svc: svcHome95?.(s.clock.ticks), paid: Math.round(p?.care39?.paid || 0), due: Math.round(p?.care39?.due || 0), cond: Math.round(p?.care39?.condition || 0) }); }
        out.pets = pets;
        // P2-4: копия вакансии фонового поиска — не у банкрота.
        const r = orgRoster271(s.country, residenceCity());
        const fld = r && Object.keys(r.byField).find(k => new Set(r.byField[k].map(e => e.name)).size >= 2);
        if (fld) {
          const prof = professions16.find(p => p.field === fld);
          const names = [...new Set(r.byField[fld].map(e => e.name))];
          const v = { profession: prof.id, country: s.country, city: residenceCity(), employer: names[1], id: 'vx' };
          s.fix27595 ??= {}; s.fix27595.bk = [{ n: names[0], cc: s.country, city: residenceCity(), t: s.clock.ticks }];
          let hits = 0; const t0 = s.clock.ticks;
          for (let k = 0; k < 40; k++) { s.clock.ticks = t0 + k; if (twinVacancy299(v, k % 3).employer === names[0]) hits++; }
          s.clock.ticks = t0; s.fix27595.bk = [];
          out.twin = { fld, hits };
        }
        // P3-1: пока арка 334 о работе идёт — «Пауза в резюме» и «Уже знают» о работе ждут; одна сцена о потере за месяц.
        s.fate334 ??= {}; const A0 = s.fate334.arc;
        s.fate334.arc = { n: 'a95', g: 'work', t0: s.clock.ticks - 3, until: s.clock.ticks + 6 };
        s.career337 ??= {};
        s.pending = [{ type: 'cv337', from: s.clock.ticks - 8, since: s.clock.ticks }, { type: 'news339', n: M.id, k: 'job', nt: s.clock.ticks - 2 }, { type: 'news339', n: M.id, k: 'baby', nt: s.clock.ticks - 2 }];
        lostWin95();
        out.arc = s.pending.map(q => q.type + (q.k ? ':' + q.k : ''));
        s.fate334.arc = A0 || null;
        s.pending = [{ type: 'lost337', end: s.clock.ticks - 1, since: s.clock.ticks }, { type: 'news339', n: M.id, k: 'job', nt: s.clock.ticks - 2 }, { type: 'cv337', from: s.clock.ticks - 8, since: s.clock.ticks }];
        lostWin95();
        out.one = s.pending.map(q => q.type + (q.k ? ':' + q.k : ''));
        s.pending = [{ type: 'news339', n: M.id, k: 'job', nt: s.clock.ticks - 2 }, { type: 'cv337', from: s.clock.ticks - 8, since: s.clock.ticks }];
        lostWin95();
        out.two = s.pending.map(q => q.type + (q.k ? ':' + q.k : ''));
        s.pending = [];
        // P3-3: ребёнок «призрака» от живого человека не из ветки — ветка остаётся.
        s.continuedFrom274 = { id: 'dead95' };
        const B = p => (p.bio27 ??= { parents: [], children: [], history: [] });
        const Dd = __person('Родственник', 70, 'f'); Dd.id = 'dead95'; Dd.alive = false; Dd.died274 = true; familyState27();
        const gp = __person('Бабушка', 95, 'f'); gp.alive = false; familyState27(); B(Dd).parents = [gp.id]; B(gp).children = [Dd.id];
        const g = __person('Родственник', 66, 'm'); familyState27(); B(g).parents = [gp.id]; B(gp).children.push(g.id);
        const fr = __person('Друг', 64, 'f'); familyState27();
        const kid = __person('Родственник', 30, 'f'); familyState27(); B(kid).parents = [g.id, fr.id]; B(g).children.push(kid.id); B(fr).children.push(kid.id);
        s.kin339 ??= {}; s.kin339.auIds = [g.id];
        s.fix27595 ??= {}; delete s.fix27595.ghost; delete s.fix27595.ghost2;
        const n1 = ghost95();
        out.keep = { n1, g: s.people.some(p => p.id === g.id), kid: s.people.some(p => p.id === kid.id) };
        // Без «настоящего» второго родителя — ветка снимается вся (и дети призрака самого прежнего героя — P2-3).
        B(kid).parents = [g.id]; B(fr).children = [];
        const g2 = __person('Родственник', 40, 'm'); familyState27(); B(g2).parents = ['dead95']; B(Dd).children = [g2.id]; s.kin339.auIds.push(g2.id);
        delete s.fix27595.ghost2;
        const n2 = ghost95();
        out.drop = { n2, g: s.people.some(p => p.id === g.id), kid: s.people.some(p => p.id === kid.id), g2: s.people.some(p => p.id === g2.id) };
        return out;
      });
      if (R && R.error) console.log('14:', R.error);
      check(BASE || R && R.pets && R.pets.every(x => x.svc && x.paid >= x.due && x.due > 0 && x.cond >= 99), 'P2-2. служба у мамы: уход за её собакой оплачен', R && R.pets);
      check(BASE || R && R.twin && R.twin.hits === 0, 'P2-4. копия вакансии фонового поиска — не у банкрота', R && R.twin);
      check(BASE || R && R.arc && !R.arc.includes('cv337') && !R.arc.includes('news339:job') && R.arc.includes('news339:baby'), 'P3-1. арка 334 о работе: «Пауза в резюме» и «Уже знают» о работе ждут', R && R.arc);
      check(BASE || R && R.one && R.one.join() === 'lost337' && R.two && R.two.join() === 'news339:job', 'P3-1. одна сцена о потере работы за месяц', R && [R.one, R.two]);
      check(BASE || R && R.keep && R.keep.g && R.keep.kid, 'P3-3. ребёнок «призрака» от живого человека — ветка не снимается', R && R.keep);
      check(BASE || R && R.drop && !R.drop.g && !R.drop.kid && !R.drop.g2, 'P2-3. ghost95: «призраки» детей самого прежнего героя снимаются (новая метка)', R && R.drop);
      check(!errors.length, '14. без ошибок', errors);
      await ctx.close();
    }

    // ---------- 15. P2-3: продолжение за внучку — 339 не заводит умершей героине детей ----------
    if (on(15)) {
      for (const seed of [901, 902, 904]) {
        const { pg, ctx, errors } = await page(browser, { country: 'pl', flags: { __kin339On: 1 }, keepSave: true, seed });
        const R = await ev(pg, async () => {
          const N = 52; s.age += N; s.year += N; s.birthYear = s.year - s.age; s.clock.ticks += N * 12;
          for (const p of s.people) { p.age += N; if (['Мать', 'Отец', 'Бабушка', 'Дедушка'].includes(p.role)) p.alive = false; }
          const sib = s.people.filter(p => ['Брат', 'Сестра'].includes(p.role)).map(p => p.id);
          s.people = s.people.filter(p => !sib.includes(p.id)); for (const p of s.people) if (p.bio27) p.bio27.children = p.bio27.children.filter(id => !sib.includes(id)); delete s.siblings274;
          const sp = person('Партнер', s.age + 1, 'm', s.country); sp.city18 = residenceCity(); sp.married = true; sp.cohabit = true; sp.role = 'Партнер'; s.people.push(sp); try { enrichPerson(sp); } catch (e) {}
          familyState27();
          const k = person('Ребенок', 44, 'f', s.country); k.city18 = residenceCity(); s.people.push(k); familyState27(); k.bio27.parents = ['player', sp.id]; if (sp.bio27) sp.bio27.children.push(k.id); k.role = 'Ребенок';
          const kp = person('Родственник', 46, 'm', s.country); kp.city18 = residenceCity(); s.people.push(kp); try { enrichPerson(kp); } catch (e) {} familyState27(); kp.role = 'Партнёр близкого'; kp.bio27.parents = [];
          s.family27.unions.push({ id: 'u-k', a: k.id, b: kp.id, status: 'together', since: s.clock.ticks - 200, married270: s.clock.ticks - 200 });
          const gc = person('Ребенок', 20, 'f', s.country); gc.city18 = residenceCity(); s.people.push(gc); familyState27(); gc.bio27.parents = [k.id, kp.id]; k.bio27.children.push(gc.id); kp.bio27.children.push(gc.id); gc.role = 'Внучка';
          __month(2);
          s.dead = true; s.ending = 'x'; log('Последняя запись', s.ending, 'Конец', true); try { estateObserve58(); } catch (e) {}
          try { save(); } catch (e) {} if (typeof flushSave264 === 'function') flushSave264(); if (window.store304 && store304.idle) await store304.idle();
          const ok = continueAs274(gc.id);
          const Dd = s.people.find(p => p.id === s.continuedFrom274?.id);
          const before = (Dd?.bio27?.children || []).slice();
          __month(4);
          return { ok, newKids: (Dd?.bio27?.children || []).filter(id => !before.includes(id)).length };
        });
        check(R && R.ok && R.newKids === 0, 'P2-3. продолжение за внучку (зерно ' + seed + '): у умершей героини нет новых детей', R);
        check(!errors.length, '15. без ошибок (' + seed + ')', errors);
        await ctx.close();
      }
    }

    // ---------- 13. Дальняя родня в записях ----------
    if (on(13)) {
      const { pg, ctx, errors } = await page(browser, { country: 'nl', flags: { __kin339On: 1 } });
      const R = await ev(pg, () => {
        __adult(45);
        try { familyState27(); } catch (e) {}
        const mom = s.people.find(p => p.role === 'Мать'); if (!mom) return { noMom: 1 };
        const G = __person('Бабушка', 90, 'f', 30), A = __person('Тетя', 66, 'f', 40), X = __person('Родственник', 40, 'm', 20), N = __person('Родственник', 20, 'f', 20);
        for (const p of [G, A, X, N]) p.bio27 = { parents: [], children: [], history: [] };
        mom.bio27.parents = [G.id]; G.bio27.children = [mom.id, A.id]; A.bio27.parents = [G.id]; A.bio27.children = [X.id]; X.bio27.parents = [A.id]; X.bio27.children = [N.id]; N.bio27.parents = [X.id];
        const out = { farX: far95(X), farN: far95(N), farA: far95(A), farMom: far95(mom) };
        // Год полон: обязательное пишется, обычное — нет.
        const fill = () => { const y = year277(); y.n = 12; };
        time277 = 1; // как в ходе месяца: запись не «прямой итог» кнопки
        const part = __person('Знакомый', 40, 'f', 10);
        fill(); const n0 = s.log.length; marrySoc270(X, part); out.wedX = s.log.length > n0;
        const sis = __person('Сестра', 40, 'f', 70); sis.bio27 = { parents: [mom.id], children: [], history: [] }; mom.bio27.children.push(sis.id);
        const part2 = __person('Знакомый', 41, 'm', 10);
        fill(); const ns = s.log.length; marrySoc270(sis, part2); out.wedSis = s.log.length > ns;
        out.quietX = deathQuiet277(X);
        // «Имущество после утраты» — только наследнику.
        X.alive = false; fill(); const n1 = s.log.length; try { openEstate58(X.id); } catch (e) { out.e1 = String(e); } out.estX = s.log.slice(0, s.log.length - n1).some(e => e.title === 'Имущество после утраты');
        // «Долг за лечение» по той же болезни — раз в год.
        const d1 = decide277('must', 'Долг за лечение', false, 'Здоровье', 'Пневмония: счёт — 100'), d2 = decide277('must', 'Долг за лечение', false, 'Здоровье', 'Пневмония: счёт — 200');
        out.med = [d1, d2];
        mom.alive = false; fill(); const n2 = s.log.length; try { openEstate58(mom.id); } catch (e) { out.e2 = String(e); } out.estMom = s.log.slice(0, s.log.length - n2).some(e => e.title === 'Имущество после утраты');
        time277 = 0;
        return out;
      });
      check(R && R.farX && R.farN && !R.farMom, 'D5. двоюродный и его дети — «далеко», мама — нет', R);
      check(R && R.wedX === false, 'D5. свадьба двоюродного — обычная запись (в полный год не пишется)', R);
      check(R && R.wedSis === true, 'D5. свадьба сестры — по-прежнему обязательная', R);
      check(R && R.estMom === true, 'D5. «Имущество после утраты» мамы (вы наследник) — пишется', R);
      check(R && R.quietX === true, 'D5. смерть двоюродного с низкой близостью — без записи и без −12', R);
      check(R && R.estX === false, 'D5. «Имущество после утраты» — только если вы наследник', R);
      check(R && R.med && R.med[0] === true && R.med[1] === false, 'D мелкое: «Долг за лечение» по той же болезни — раз в год', R && R.med);
      check(!errors.length, '13. без ошибок', errors);
      await ctx.close();
    }
  } catch (e) { check(false, 'сбой теста', String(e && e.stack || e)); }
  finally { await browser.close(); }
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
