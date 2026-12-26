// Проверки сборки 531 «Сверка №32: хвосты» (fixes531-data.js, fixes531.js, fixes531-win.js).
//   node tools/verify531_sverka.js            — с индексом цен 294
//   INF=off node tools/verify531_sverka.js    — без индекса
//   BASE=1 — index.html без файлов 531: проверки нового поведения падают.
//   ONLY=0,1,… — разделы.
//  0. Подключение, кэш, build414, order_check, text_audit, «Что нового», без Math.random и верхних let/var.
//  1. Переезд семьи 275.29: разведённый второй родитель, родитель под стражей не едут и не платят.
//  2. «×» прячет пункт, дописанный в decisionItems24 после фильтров отсрочки.
//  3. 377: «Имя умерла» в прогнозе, а не «больше нет»; 4. ось eco Кореи 331.
//  5. 499: подсказка согласия у «Погулять с собакой вместе».
//  6. 513: после срока — окно «Забрать детей», договорились — дети снова с вами (дело 275.81).
//  7. 520: отпуск по уходу кончается раньше, когда ухаживать больше не за кем; прогноз = факт.
//  8. 279.1.1 и 279.1.4: тесты по умолчанию — INF=off (плата программ — геттер индекса жизни).
//  9. «Люди» при отрисовке не пишут в s (archived27527 → company18()).
// 11. Корея, срочный договор кончается: «Выходное пособие» в прогнозе, прогноз = факт (находка 479 — договор продлевал 305).
// 12. Германия, зерно 4793, все системы: прогноз = факт (находка 479 не воспроизводится).
// 10. Без window.__fix531On — s побайтово как без файлов 531 (24 мес.); с ним — 24 мес. без NaN и ошибок.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = D('index.html');
const INDEXB = INDEX0.replace(/<script src="fixes531(-data|-win)?\.js[^"]*"><\/script>/g, '');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEXB : INDEX0;
// Пункт «Ожидают ответа», который дописывает в decisionItems24 «поздний» файл (после notices270): для проверки «×».
const LATE_ITEM = '<script>decisionItems24=(function(b){return function(){const l=b.apply(this,arguments);if(window.__late531&&s&&!s.dead)l.push({ref:{kind:"test531",id:"x"},q:{status:"offered"},title:"Пункт 531",note:""});return l;};})(decisionItems24);</script>';
const INDEXL = (BASE ? INDEXB : INDEX0).replace('<script src="staff511.js', LATE_ITEM + '<script src="staff511.js');
const ALL = ['__fate334On', '__remote336On', '__career337On', '__elder338On', '__kin339On', '__fam340On', '__div341On', '__mir342On', '__prac343On', '__money344On', '__adm345On', '__circ347On', '__vol348On', '__fu352On', '__chg351On', '__w353On', '__wed359On', '__bday361On', '__step363On', '__fon375On', '__auto386On', '__char382On', '__fix408On', '__fix413On', '__fix415On', '__fix416On', '__fix417On', '__fix419On', '__fix420On', '__fon381On', '__gift401On', '__invest378On', '__money411On', '__move377On', '__ofw410On', '__plans385On', '__plans412On', '__turn379On', '__view383On', '__fix421On', '__fix427On', '__fix428On', '__fix438On', '__fame443On', '__fame444On', '__views445On', '__care447On', '__kids452On', '__money455On', '__work457On', '__health458On', '__rel459On', '__know460On', '__fr461On', '__fix478On'];
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 900) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'ru', seed = 531, gender = 'f', on = true, index = INDEX, flags = [], keepSave = false, startAge = 18 } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(([on, flags]) => { for (const f of flags) window[f] = 1; if (on) window.__fix531On = 1; }, [on, flags]);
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
  await pg.evaluate(() => { try { localStorage.clear(); } catch (e) {} s = null; intro(); });
  // 531 по проверке: startAge — аргументом (раньше в браузер уходило String(startAge) элемента #startAge — «[object …]»,
  // и все страницы рождались с нуля лет); в «Начале жизни» только 0 и 18.
  await pg.evaluate(([country, gender, age]) => {
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', age); set('gender', gender); set('name', ''); set('familyOrigin17', 'local');
  }, [country, gender, startAge >= 18 ? '18' : '0']);
  // 531 по проверке (как 478, 507, 508): зерно, «Родиться» и остановка часов — одним вызовом. Между отдельными вызовами
  // таймеры и их микрозадачи сдвигали счётчик Date.now — под нагрузкой раздел 10 мигал.
  await pg.evaluate(([sd, at]) => {
    window.__detBirth(sd, at);
    start();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    window.__detAfter();
  }, [seed, det.T0 + (seed % 1000) * 86400000]);
  await pg.evaluate(k => {
    s.pending = []; s.clock.running = false;
    if (!k) { window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {}; }
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; g.held = []; } if (s.director277) { s.director277.y = null; s.director277.sk = []; } };
    window.__month = keep => { if (!keep) __close(); s.clock.running = false; __room(); advanceMonth(); if ($('#modal').open) closeModal(); if (!keep) s.pending = []; if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if ($('#modal').open) closeModal(); if (!keep) s.pending = []; } };
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' || k === 'savedAt' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
    window.__adult = (a = 40) => { const d = a - s.age; s.age = a; s.birthYear -= d; s.health = 90; s.mood = 60; s.clock.fatigue = 10; s.illness = null; try { thought277.auto.base = 0; } catch (e) {} };
  }, keepSave);
  return { pg, ctx, errors };
}

(async () => {
  if (want(0)) {
    const ORD = require('./order_check');
    const order = ORD.scripts(INDEX0), s511 = order.indexOf('staff511.js'), d = order.indexOf('fixes531-data.js'), j = order.indexOf('fixes531.js'), w = order.indexOf('fixes531-win.js'), g = order.indexOf('gate277b.js'), f90 = order.indexOf('fixes27590-data.js');
    check(BASE || d > s511 && j === d + 1 && f90 > j && ORD.tail(order, j, f90) && w >= 0 && w < g, '0. fixes531-data.js и fixes531.js — после staff511, перед fixes27590*.js; -win — до gate277b.js', order.slice(d - 2, j + 2));
    const raw = D('offline-assets.json'), off = JSON.parse(raw);
    check(BASE || ['fixes531.js', 'fixes531-data.js', 'fixes531-win.js'].every(x => off.includes(x)) && JSON.stringify(off) === raw && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: три файла, одна строка, по порядку');
    const ver = require('./lib/ver454');
    const cache = +(/life-offline-317\.(\d+)/.exec(D('offline-worker.js')) || [0, 0])[1];
    check(BASE || ver.cache(D('offline-worker.js'), 400), '0. кэш life-offline-317.400 или новее', cache);
    const b414 = /const build414=\{name:'(\d+)',title:'([^']*)',cache:'317\.(\d+)'\}/.exec(D('launch414-data.js'));
    check(BASE || b414 && +b414[1] >= 531 && +b414[3] === cache, '0. build414 — сборка 531 и новее, кэш как у offline-worker.js', b414 && b414[0]);
    check(BASE || require('./lib/ver454').dv(INDEX0, 401), '0. director277-data.js — ?v не меньше своего номера (541: кэш поднимают и без правки таблиц)');
    check(BASE || /\['531','Сверка №32: хвосты',/.test(D('ui453-data.js')), '0. «Что нового» 453: строка 531');
    check(BASE || /LIVE_DATA = \{[^}]*'fixes531-data\.js'/.test(D('tools/text_audit.py')) && /MARKUP_FILES = \{[^}]*'fixes531-data\.js'/.test(D('tools/text_audit.py')), '0. fixes531-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
    check(BASE || /fixes531:\s*531/.test(D('tools/order_check.js')), '0. order_check: LATE.fixes531');
    check(BASE || /pendingClass277\.kids531='answer'/.test(D('director277-data.js')), '0. director277-data.js: окно kids531 — ответ');
    const src = BASE ? '' : ['fixes531.js', 'fixes531-data.js', 'fixes531-win.js'].map(f => D(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')).join('\n');
    check(BASE || src && !/Math\.random\s*\(/.test(src) && !/^(let|var)\s/m.test(src) && !/\(\?<[!=]/.test(src), '0. без вызовов Math.random, верхних let/var и lookbehind');
    const head = D('docs/CLAUDE-full.md').split('\n## ')[0];
    check(BASE || /(Текущая сборка —|до неё) 531 /.test(head) && /Сверка №32: хвосты с 531/.test(D('docs/CLAUDE-full.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-531.txt')) && /verify531_sverka/.test(D('docs/handoff/release-suite.sh')), '0. CLAUDE.md, CHANGES-531.txt, release-suite');
    // 8. Тесты 279.1.1 и 279.1.4 — по умолчанию без индекса (как release-suite и 279.1.3).
    check(BASE || /process\.env\.INF \?\? 'off'/.test(D('tools/verify27911_quebec.js')) && /process\.env\.INF \?\? 'off'/.test(D('tools/verify27914_ids.js')), '8. verify27911 и verify27914 — по умолчанию INF=off');
  }

  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без файлов 531' : 'код: файлы 531') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 1. Переезд семьи ----------
    if (want(1)) {
      const { pg, ctx, errors } = await page(browser, { startAge: 10, seed: 5311 });
      const r = await ev(pg, () => {
        const out = {};
        const mom = s.people.find(p => p.role === 'Мать' && p.alive), dad = s.people.find(p => p.role === 'Отец' && p.alive);
        if (!mom || !dad) return { none: 1 };
        s.family17 = s.family17 || ensureFamily17();
        s.family17.separation132 = { otherParentId: dad.id };
        s.housing.mode = 'parents'; s.housing.occupant = mom.id;
        for (const p of [mom, dad]) { p.country = s.country; p.privateCash = c().cost * 20; }
        const dad0 = dad.privateCash;
        const to = s.country === 'de' ? 'nl' : 'de';
        beginFamilyMove(mom, to);
        const m = s.family17.familyMove;
        out.m = m ? { parts: m.parts.map(x => x.payer), part: m.participants } : null;
        out.mom = mom.id; out.dad = dad.id;
        if (m) { completeFamilyMove17({ moveId: m.id }); }
        out.dadCash = dad.privateCash === dad0; out.dadCc = dad.country; out.momCc = mom.country; out.to = to;
        // Под стражей: второй родитель после развода не нужен — вернём развод, посадим отца, переезжает мама.
        s.family17.separation132 = null; s.family17.familyMove = null;
        mom.country = dad.country = s.country = s.housing.country = (s.country === to ? to : s.country);
        dad.custody145 = { status: 'serving', until: s.clock.ticks + 60 };
        const to2 = mom.country === 'fr' ? 'es' : 'fr';
        beginFamilyMove(mom, to2);
        const m2 = s.family17.familyMove;
        out.m2 = m2 ? { parts: m2.parts.map(x => x.payer), part: m2.participants } : null;
        return out;
      });
      check(!r.none && r.m && r.m.part.includes(r.mom) && !r.m.part.includes(r.dad) && !r.m.parts.includes(r.dad), '1. разведённый отец не едет с мамой и не платит', r);
      check(!r.none && r.dadCash && r.dadCc !== r.to && r.momCc === r.to, '1. после переезда: отец остался, его деньги целы, мама уехала', r);
      check(!r.none && r.m2 && !r.m2.part.includes(r.dad) && !r.m2.parts.includes(r.dad), '1. отец под стражей с семьёй не едет и не платит', r && r.m2);
      check(errors.length === 0, '1. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 1б–1г (по проверке): второй родитель уезжает сам; родитель на заработках; 502 ----------
    if (want(1)) {
      const { pg, ctx, errors } = await page(browser, { startAge: 10, seed: 5312, flags: ['__fix415On', '__fix420On'] });
      const r = await ev(pg, () => {
        const out = {};
        const mom = s.people.find(p => p.role === 'Мать' && p.alive), dad = s.people.find(p => p.role === 'Отец' && p.alive);
        if (!mom || !dad) return { none: 1 };
        s.family17 = s.family17 || ensureFamily17();
        s.family17.separation132 = { caregiverId: mom.id, otherParentId: dad.id };
        s.housing.mode = 'parents'; s.housing.occupant = mom.id;
        for (const p of [mom, dad]) { p.country = s.country; p.privateCash = c().cost * 20; }
        // Общая сестра (живёт с мамой) и сын отца от другой семьи.
        const sis = person('Сестра', 8, 'f', s.country); sis.role = 'Сестра'; sis.age = 8; sis.alive = true; sis.bio27 = { parents: [mom.id, dad.id] }; s.people.push(sis);
        const half = person('Брат', 6, 'm', s.country); half.role = 'Брат'; half.age = 6; half.alive = true; half.bio27 = { parents: [dad.id, 'x531'] }; s.people.push(half);
        const to = s.country === 'de' ? 'nl' : 'de';
        beginFamilyMove(dad, to);
        const m = s.family17.familyMove;
        out.m = m ? { part: m.participants, parts: m.parts.map(x => x.payer) } : null;
        out.ids = { mom: mom.id, dad: dad.id, sis: sis.id, half: half.id };
        // Отец на заработках (410): мама переезжает без него, он не платит; 420 больше не останавливает весь переезд.
        s.family17.familyMove = null; s.family17.separation132 = null; s.fix415 = null;
        s.people = s.people.filter(p => p !== half);
        const keep = window.episode410; window.episode410 = (p) => p && p.id === dad.id;
        try {
          beginFamilyMove(mom, to);
          const m2 = s.family17.familyMove;
          out.m2 = m2 ? { part: m2.participants, parts: m2.parts.map(x => x.payer) } : null;
          out.hold = (s.fix415?.mv?.h || []).map(x => x.id);
          s.family17.familyMove = null; s.fix415 = null;
          // Сам затеявший — на заработках: 420 по-прежнему не начинает.
          beginFamilyMove(dad, to); out.m3 = !!s.family17.familyMove; s.family17.familyMove = null;
          // 502: своя группа переезда ради трейни — тоже без родителя на заработках.
          out.o502 = typeof out502 === 'function' ? out502(mom).map(p => p.id) : null;
        } finally { window.episode410 = keep; }
        return out;
      });
      check(!r.none && r.m && r.m.part.includes(r.ids.dad) && !r.m.part.includes(r.ids.mom) && !r.m.parts.includes(r.ids.mom), '1б. отец (живёт отдельно) уезжает сам: мама не едет и не платит', r);
      check(!r.none && r.m && !r.m.part.includes(r.ids.sis) && r.m.part.includes(r.ids.half), '1б. общая сестра остаётся с мамой, сын отца от другой семьи — с ним', r);
      check(!r.none && r.m2 && r.m2.part.includes(r.ids.mom) && !r.m2.part.includes(r.ids.dad) && !r.m2.parts.includes(r.ids.dad) && !r.hold.includes(r.ids.dad), '1в. отец на заработках: мама переезжает без него, его деньги не откладываются', r);
      check(!r.none && r.m3 === false, '1в. сам затеявший на заработках — переезд не начинается (420)', r);
      check(!r.none && Array.isArray(r.o502) && r.o502.includes(r.ids.dad), '1г. 502: группа переезда ради трейни — без родителя на заработках', r);
      check(errors.length === 0, '1б. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 2. «×» у позднего пункта ----------
    if (want(2)) {
      const { pg, ctx, errors } = await page(browser, { index: INDEXL });
      const r = await ev(pg, () => {
        window.__late531 = 1;
        const out = {};
        out.before = decisionItems24().some(i => i.ref.kind === 'test531');
        notices59().snoozed['test531:x'] = s.clock.ticks + 3;
        out.after = decisionItems24().some(i => i.ref.kind === 'test531');
        s.clock.ticks += 4;
        out.back = decisionItems24().some(i => i.ref.kind === 'test531');
        s.clock.ticks -= 4;
        return out;
      });
      check(r.before === true && r.after === false && r.back === true, '2. поздний пункт прячется по «×» и возвращается после срока', r);
      check(errors.length === 0, '2. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 3–4. Тексты 377 и ось eco ----------
    if (want(3)) {
      const { pg, ctx, errors } = await page(browser, { flags: ['__move377On'] });
      const r = await ev(pg, () => {
        const P = person('Партнер', s.age, 'f', s.country); P.role = 'Партнер'; P.alive = false; s.people.push(P);
        const d = destPartner377({ pid: P.id }, 0);
        return { why: d && d.why, eco: norm331('kr', 'axis.eco', s.year), name: P.name };
      });
      check(r.why && /умерла/.test(r.why) && !/больше нет/.test(r.why), '3. 377: «Имя умерла», а не «больше нет»', r);
      check(Math.abs(r.eco - .4) < 1e-9, '4. 331: ось eco Кореи — 0,4', r.eco);
      check(errors.length === 0, '3. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 5. Встречи с собакой: подсказка согласия ----------
    if (want(5)) {
      const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 5315, flags: ['__dogs499On'] });
      const r = await ev(pg, () => {
        __adult(30);
        try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {} __close();
        const F = person('Друг', 31, 'f', s.country); F.role = 'Друг'; F.city18 = residenceCity(); F.bond = 80; F.alive = true; s.people.push(F); try { enrichPerson(F); } catch (e) {} F.role = 'Друг'; F.bond = 80;
        s.pets = s.pets || [];
        const p = { id: 'dog531', kind: 'dog', name: 'Рекс', sex38: 'm', months: 36, withYou: 30, trait: 'встречает у двери', bond: 50, alive: true, life: 200, lastCare: -1, notes: [], seen2772: 1, owner291: 1 };
        p.household183 = { owner: 'player', keeper: 'player', payer: 'player', country: s.country, city: residenceCity() };
        s.pets.push(p); ensurePets38();
        meetingList255(F.id, false);
        const b = [...document.querySelectorAll('#modal button')].find(x => /Погулять с собакой вместе/i.test(x.textContent));
        const out = { txt: b ? b.textContent : null, dis: b ? b.disabled : null };
        __close();
        return out;
      });
      check(r.txt && /около \d+%|— \d+%/.test(r.txt), '5. «Погулять с собакой вместе» — с подсказкой согласия', r);
      check(errors.length === 0, '5. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 6. Забрать детей после срока ----------
    if (want(6)) {
      const { pg, ctx, errors } = await page(browser, { seed: 5316, flags: ['__grey513On', '__div341On', '__custody446On', '__custody498On'] });
      const r = await ev(pg, () => {
        __adult(36);
        const E = person('Бывший партнер', 37, 'm', s.country); E.role = 'Бывший партнер'; E.alive = true; E.city18 = residenceCity(); s.people.push(E); try { enrichPerson(E); } catch (e) {} E.role = 'Бывший партнер'; E.bond = 60; if (E.inner) { E.inner.trust = 60; E.inner.strain = 5; }
        const k = person('Ребенок', 9, 'f', s.country); k.role = 'Ребенок'; k.alive = true; k.age = 9; s.people.push(k); try { enrichPerson(k); } catch (e) {} k.role = 'Ребенок'; k.age = 9;
        k.bio27 = k.bio27 || {}; k.bio27.parents = ['player', E.id]; k.parentId = 'player';
        s.div27581 = { c: { [E.id]: { t: s.clock.ticks - 20, st: 'done', w: E.id, how: 'jail513', kids: [k.id], n: 0, prev: null, done: s.clock.ticks - 20 } } };
        k.country = E.country;
        s.grey513 = { v: 513, mt: null, sc: {}, out: { q0: s.clock.ticks - 1 } };
        window.agreeChance27581 = () => 1; if (typeof cfg531 === 'object') { cfg531.back.agreeMax = 1; cfg531.back.agree = 0; }
        s.pending = [];
        if (typeof backMonth531 === 'function') backMonth531();
        const out = { q: (s.pending[0] || {}).type };
        if (s.pending.length) { resolvePending(); }
        out.head = document.querySelector('#modal h2')?.textContent || '';
        const btns = [...document.querySelectorAll('#modal button')].map(b => b.textContent);
        out.btns = btns;
        const b = [...document.querySelectorAll('#modal button')].find(x => /^Договориться/i.test((typeof optLabel273 === 'function' ? optLabel273(x) : '') || x.textContent.trim()));
        if (b) b.click();
        out.w = s.div27581.c[E.id].w; out.with = typeof with27581 === 'function' ? !!with27581(k) : null;
        out.rec = (s.log.find(e => /^Дети дома/.test(e.title)) || {}).text || '';
        __close();
        return out;
      });
      check(r.q === 'kids531' && /Забрать детей/.test(r.head), '6. после срока — окно «Забрать детей · Имя»', r);
      check(r.w === 'player' && r.with === false && /снова живёт с вами/.test(r.rec), '6. договорились — ребёнок снова с вами, дело 275.81 у вас', r);
      // 6б (по проверке): второй срок — дети снова у второго родителя; после выхода окно приходит снова.
      const r2 = await ev(pg, () => {
        const id = Object.keys(s.div27581.c)[0], c = s.div27581.c[id];
        c.w = id; c.how = 'jail513'; c.st = 'done'; c.done = s.clock.ticks; s.pending = [];
        for (const k of c.kids) { const p = s.people.find(x => x.id === k); const E = s.people.find(x => x.id === id); if (p && E) p.country = E.country; }
        s.clock.ticks += 2; s.grey513.out.q1 = s.clock.ticks - 1;
        backMonth531();
        return { q: (s.pending[0] || {}).type, kb: s.fix531?.kb?.[id] };
      });
      check(r2.q === 'kids531', '6б. второй срок: после выхода окно «Забрать детей» приходит снова', r2);
      // 6в: окно ждёт семейных окон других сборок, а сборки со своими списками видят его (как 523).
      const r3 = await ev(pg, () => {
        const out = {};
        s.pending = [{ type: 'kids531', e: 'x', t: s.clock.ticks }];
        out.b446 = typeof busyRe446 === 'function' ? busyRe446().test('kids531') : null;
        out.f410 = typeof famWaits410 === 'function' ? !!famWaits410() : null;
        out.fam = cfg478.fam.test('kids531');
        s.pending = []; s.director277 = s.director277 || {}; const g = s.director277.g = s.director277.g || {}; const h0 = g.held;
        g.held = [{ q: { type: 'care447' } }];
        out.wait = famWait531();
        g.held = h0 || [];
        return out;
      });
      check(r3.fam && r3.b446 !== false && r3.f410 !== false && r3.wait === true, '6в. окно 531 — семейное в обе стороны (cfg478.fam, 446, 410; ждёт окна у шлюза)', r3);
      check(errors.length === 0, '6. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 7. Отпуск по уходу кончается раньше ----------
    if (want(7)) {
      const { pg, ctx, errors } = await page(browser, { country: 'jp', seed: 5317, flags: ['__care520On'] });
      const r = await ev(pg, () => {
        const out = {}; window.gate276 = () => true; try { thought277.auto.base = 0; } catch (e) {}
        __adult(42); s.people = s.people.filter(p => !['Партнер', 'Друг', 'Знакомый', 'Знакомство'].includes(p.role));
        s.job = generateJob(); s.job.salary = Math.round(c().wage * 1.5); s.workHours = 40;
        try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {} __close(); s.cash = c().cost * 8;
        let m = s.people.find(p => p.role === 'Мать' && p.alive); if (!m) { m = person('Мать', 90, 'f', s.country); m.role = 'Мать'; s.people.push(m); }
        m.age = 90; m.alive = true; m.country = s.country; m.city18 = residenceCity(); m.bond = 70; m.bio27 = m.bio27 || {}; m.bio27.health = 30; updateAging58(m);
        const a = m.aging58; a.care = { mode: 'self', helper: null, hours: Math.max(8, a.need), fee: 0, country: m.country, city: m.city18, status: 'active', until: s.clock.ticks + 600, lastPaid: -1 };
        s.job.company18 = undefined; company18(); s.job.company18.months = 30; s.job.company18.size = 'large';
        __month();
        out.ok = typeof ask520 === 'function' && ask520(6);
        for (let i = 0; i < 3 && !s.hours302?.leave; i++) __month();
        out.leave0 = !!s.hours302?.leave?.care520;
        m.alive = false; m.died54 = { tick: s.clock.ticks };
        const T = s.clock.ticks;
        out.now1 = leaveNow302(T + 1); out.ben1 = benefit520(T + 1);
        s.cash = c().cost * 8;
        const F = forecast27514(3), fact = [];
        const R = Math.random; let a2 = 7; Math.random = () => { a2 = (a2 * 9301 + 49297) % 233280; return .1 + .89 * a2 / 233280; };
        try { for (let k = 0; k < 3; k++) { __month(); fact.push(s.cash); } } finally { Math.random = R; }
        out.F = F.map(f => Math.round(f.cash)); out.fact = fact.map(Math.round);
        out.leave1 = s.hours302?.leave || null;
        out.end = (s.log.find(e => e.title === 'Отпуск по уходу закончился') || {}).text || '';
        return out;
      });
      check(r.ok && r.leave0, '7. отпуск по уходу оформлен (Япония, по закону)', r);
      check(r.now1 === false && r.ben1 === 0, '7. мамы не стало — со следующего месяца отпуска и пособия нет', r);
      check(!r.leave1 && /умерла/.test(r.end) && /раньше срока/.test(r.end), '7. запись «Отпуск по уходу закончился» — раньше срока', r);
      check(r.F && r.fact && r.F[0] === r.fact[0] && r.F[1] === r.fact[1], '7. прогноз = факт два месяца', r);
      check(errors.length === 0, '7. без ошибок страницы', errors);
      await ctx.close();
    }
    // ---------- 7б–7в (по проверке): ответ ещё не пришёл, а человека уже нет; смерть посреди оплаченного месяца ----------
    if (want(7)) {
      const { pg, ctx, errors } = await page(browser, { country: 'jp', seed: 5318, flags: ['__care520On'] });
      const r = await ev(pg, () => {
        const out = {}; window.gate276 = () => true; try { thought277.auto.base = 0; } catch (e) {}
        __adult(42); s.people = s.people.filter(p => !['Партнер', 'Друг', 'Знакомый', 'Знакомство'].includes(p.role));
        s.job = generateJob(); s.job.salary = Math.round(c().wage * 1.5); s.workHours = 40;
        try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {} __close(); s.cash = c().cost * 8;
        let m = s.people.find(p => p.role === 'Мать' && p.alive); if (!m) { m = person('Мать', 90, 'f', s.country); m.role = 'Мать'; s.people.push(m); }
        m.age = 90; m.alive = true; m.country = s.country; m.city18 = residenceCity(); m.bond = 70; m.bio27 = m.bio27 || {}; m.bio27.health = 30; updateAging58(m);
        const a = m.aging58; a.care = { mode: 'self', helper: null, hours: Math.max(8, a.need), fee: 0, country: m.country, city: m.city18, status: 'active', until: s.clock.ticks + 600, lastPaid: -1 };
        s.job.company18 = undefined; company18(); s.job.company18.months = 30; s.job.company18.size = 'large';
        __month();
        out.ok = typeof ask520 === 'function' && ask520(6);
        out.ask = !!s.hours302?.ask && !s.hours302?.leave;
        m.alive = false; m.died54 = { tick: s.clock.ticks };
        s.cash = c().cost * 8;
        const F = forecast27514(4), fact = [], ben = [];
        const R = Math.random; let a2 = 9; Math.random = () => { a2 = (a2 * 9301 + 49297) % 233280; return .1 + .89 * a2 / 233280; };
        try { for (let k = 0; k < 4; k++) { __month(); fact.push(s.cash); ben.push(!!s.hours302?.leave); } } finally { Math.random = R; }
        out.F = F.map(f => Math.round(f.cash)); out.fact = fact.map(Math.round); out.leaveByMonth = ben;
        // 7в: отпуск идёт, человек умер посреди уже оплаченного месяца (после begin302) — этот месяц остаётся отпуском.
        const z = s.hours302; z.leave = { co: co302(s.job), from: s.clock.ticks - 1, n: 4, t: s.clock.ticks - 1, care520: { pid: m.id, pay: .5, amt: 100, cc: s.country, law: 1 } };
        z.tick = s.clock.ticks;
        out.nowT = leaveNow302(s.clock.ticks); out.nowT1 = leaveNow302(s.clock.ticks + 1); out.endT1 = leaveEnd302(s.clock.ticks + 1);
        z.leave = null;
        return out;
      });
      check(r.ok && r.ask, '7б. просьба об отпуске по уходу подана, ответ ещё не пришёл', r);
      check(r.F && r.fact && r.F.every((v, i) => v === r.fact[i]), '7б. человека не стало до ответа: прогноз = факт 4 месяца (месяц ответа — отпуск, дальше работа)', r);
      check(r.leaveByMonth && r.leaveByMonth[0] === true && r.leaveByMonth[1] === false, '7б. отпуск — только месяц ответа', r);
      check(r.nowT === true && r.nowT1 === false && r.endT1 == null, '7в. умер посреди оплаченного месяца: этот месяц — отпуск, следующий — нет', r);
      check(errors.length === 0, '7б. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 9. «Люди»: отрисовка не пишет в s ----------
    if (want(9)) {
      const { pg, ctx, errors } = await page(browser, { seed: 5319 });
      const r = await ev(pg, () => {
        __adult(30);
        s.job = generateJob(); s.job.salary = Math.round(c().wage); delete s.job.company18;
        const P = person('Знакомый', 31, 'f', s.country); P.role = 'Знакомый'; P.alive = true; s.people.push(P); try { enrichPerson(P); } catch (e) {} P.role = 'Знакомый';
        P.contexts48 = { 'work:emp531': 'colleague' }; P.city18 = residenceCity(); P.country = s.country;
        try { render(); } catch (e) {} delete s.job.company18; s.job.title = String(s.job.title) + ' '; /* кэш ctx27527 — по подписи */
        const A = SNAP();
        let n = 0; const R = Math.random; Math.random = () => { n++; return R(); };
        try { contactResults64(); } finally { Math.random = R; }
        const B = SNAP();
        return { same: A === B, diff: A === B ? [] : __diff(A, B), rand: n };
      });
      check(r.same && r.rand === 0, '9. «Люди»: отрисовка не пишет в s и не тратит Math.random', r);
      check(errors.length === 0, '9. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 11. Срочный договор в Корее: «Выходное пособие» в прогнозе ----------
    if (want(11)) {
      const { pg, ctx, errors } = await page(browser, { country: 'kr', seed: 5321, flags: ['__money411On', '__fix428On', '__fix421On', '__fix427On'] });
      const r = await ev(pg, () => {
        __adult(35); try { thought277.auto.base = 0; } catch (e) {}
        s.job = generateJob(); s.job.salary = Math.round(c().wage); s.job.tenure = 3; s.workHours = 40;
        try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {} __close(); s.cash = c().cost * 8;
        s.job.contract45 = { type: 'fixed', started: s.clock.ticks - 36, until: s.clock.ticks + 3, d305: s.clock.ticks + 3 };
        __month();
        const F = forecast27514(6);
        const rows = []; for (let k = 1; k <= 6; k++) { const L = at27514(k, lines27514); rows.push((L.inc || []).filter(x => x.id === 'eos411').map(x => Math.round(x.v))); }
        const fact = []; const R = Math.random; let a2 = 11; Math.random = () => { a2 = (a2 * 9301 + 49297) % 233280; return .1 + .89 * a2 / 233280; };
        try { for (let k = 0; k < 4; k++) { __month(); fact.push(s.cash); } } finally { Math.random = R; }
        return { rows, F: F.slice(0, 4).map(f => Math.round(f.cash)), fact: fact.map(Math.round), job: !!s.job, eos: (s.log.find(e => /^Выходное пособие/.test(e.title)) || {}).text || '' };
      });
      check(r.rows && r.rows.some(x => x.length), '11. Корея, срочный договор: в прогнозе — строка «Выходное пособие»', r);
      check(r.F && r.fact && r.F.every((v, i) => v === r.fact[i]), '11. прогноз = факт 4 месяца (конец договора и пособие)', r);
      check(errors.length === 0, '11. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 12. Германия, зерно 4793, все системы (находка 479: счета быта на 62 € ниже прогноза) — прогноз = факт ----------
    if (want(12)) {
      const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 4793, flags: ALL.filter(f => f !== '__bday361On') });
      const r = await ev(pg, () => {
        for (let i = 0; i < 6; i++) { __month(); if (s.dead) break; }
        __adult(66);
        s.job = generateJob(); s.job.salary = Math.round(c().wage * 1.5); try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {} __close(); s.workHours = 40;
        s.birthMonth = (s.clock.month + 3) % 12; s.cash = countries[s.country].cost * 5;
        window.createIncident56 = () => null;
        __month();
        const F = forecast27514(6), fact = [], lines = [], flines = [], same = [];
        for (let k = 1; k <= 6; k++) { const L = at27514(k, lines27514); flines.push((L.out || []).map(x => x.id + ':' + Math.round(x.v)).join(',')); }
        // 531 по проверке: живёте у мамы; её работа — случайное событие людей мира (family27), прогноз его не знает. Со
        // страницей, родившейся правда с 18 лет, мама в январе становится курьером — счета быта ниже на 62 € (та самая находка
        // 479): деньги родителя выросли. Сравниваются месяцы до смены её работы.
        const host = () => { const d = typeof parentLiving17 === 'function' ? parentLiving17() : null, p = d ? living(d.parentId) : null; return p ? JSON.stringify(p.bio27?.job || null) : ''; };
        const job0 = host();
        for (let k = 0; k < 6; k++) { same.push(host() === job0); __month(); fact.push(s.cash); lines.push(JSON.stringify(s.chg351?.cash?.out || null)); }
        return { d: F.map((f, i) => Math.round(fact[i] - f.cash)), same, flines, lines, hh: s.people.filter(p => p.cohabit || p.role === 'Партнер').map(p => p.role + ':' + p.cohabit) };
      });
      check(r && r.d && r.same && r.same.filter(Boolean).length >= 4 && r.d.every((x, i) => !r.same[i] || Math.abs(x) <= 2), '12. de 4793, все системы: прогноз = факт, пока у родителя, с которым живёте, та же работа (находка 479 — смена работы мамы)', r);
      check(errors.length === 0, '12. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 10. Без флага — побайтово ----------
    if (want(10)) {
      const run = async (index, on) => {
        const { pg, ctx, errors } = await page(browser, { index, on, seed: 5320, startAge: 10 });
        const r = await ev(pg, () => { for (let i = 0; i < 24; i++) __month(); return { s: SNAP(), bad: __bad() }; });
        await ctx.close(); return { ...r, errors };
      };
      const A = await run(INDEX0, false), B = await run(INDEXB, false), C = await run(INDEX0, true);
      check(!BASE && typeof A.s === 'string' && A.s === B.s, '10. без window.__fix531On — s побайтово как без файлов 531', A.s && B.s ? (() => { let i = 0; while (i < A.s.length && A.s[i] === B.s[i]) i++; return [A.s.length, B.s.length, A.s.slice(Math.max(0, i - 200), i + 200), B.s.slice(Math.max(0, i - 200), i + 200)]; })() : [A.error, B.error]);
      check(typeof C.s === 'string' && !C.bad.length && !C.errors.length, '10. с флагом — 24 мес. без NaN и ошибок', [C.bad, C.errors, C.error]);
    }
  } finally {
    await browser.close();
  }
  console.log('\n' + pass + '/' + (pass + fail));
  process.exit(fail ? 1 : 0);
})();
