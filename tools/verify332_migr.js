// Проверки сборки 332 «Мигранты: гражданство и адаптация» (migr332-data.js, migr332.js).
//   node tools/verify332_migr.js            — с индексом цен 294
//   INF=off node tools/verify332_migr.js    — без индекса
//   BASE=1 — index.html без migr332*.js: проверки нового поведения падают (так было до 332).
// Игра раздаётся с диска, сервер не нужен; детерминизм — det27567 с зерном.
//  0. Подключение (порядок, офлайн-список, кэш, director, text_audit), без Math.random и lookbehind, документы.
//  1. Таблицы: ПМЖ и гражданство на все 25 стран, уверенность и источник; у первых 14 — прежнее правило ПМЖ.
//  2. ПМЖ: у первых 14 settlementQuote124 как до 332; у поздних — свой срок, язык и сбор, settle124 спишет то, что на кнопке.
//  3. «Почему у меня такие гражданства»: место рождения, родители, натурализация, прежнее; подсказка строки профиля;
//     окно по нажатию; отрисовка профиля и досье не пишет.
//  4. Подпись режима семьи на экране новой жизни — меняется с режимом и страной.
//  5. «Путь к гражданству»: шкала, сроки = проверкам settlementQuote124 и naturalizationQuote45, язык, экзамен,
//     прежнее гражданство (как решит naturalize231), что даёт; окно не пишет.
//  6. Культурный шок: после переезда — настроение в 3–6 месяцы, «Первые месяцы» и «Свои места»; без Math.random;
//     старое сохранение (переезд до 332) — ничего; родная страна — ничего.
//  7. Мысли: близкие дома давно без связи — «Созвониться», «Написать»; шок — «Языки».
//  8. Продолжение 274: состояние заново, гражданство по месту рождения; месяцы без NaN и ошибок.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEX0.replace(/<script src="migr332(-data)?\.js[^"]*"><\/script>/g, '') : INDEX0;
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const note = t => console.log('     ' + t);
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));

async function page(browser, { country = 'de', seed = 332, gender = 'f', mode = 'local', age = '18' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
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
  await pg.evaluate(() => { try { localStorage.clear(); } catch (e) {} s = null; intro(); });
  await pg.evaluate(([country, gender, mode, age]) => {
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', age); set('gender', gender); set('name', ''); set('familyOrigin17', mode); set('familyHousehold131', 'two');
  }, [country, gender, mode, age]);
  await det.beforeBirth(pg, { seed });
  await pg.evaluate(() => {
    start();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
  });
  await det.afterBirth(pg);
  await pg.evaluate(() => {
    s.pending = []; s.clock.running = false;
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; } if (s.director277) { s.director277.y = null; s.director277.sk = []; s.director277.last = {}; s.director277.rep = {}; } };
    window.__month = () => { __close(); s.clock.running = false; __room(); advanceMonth(); s.pending = []; if ($('#modal').open) closeModal(); if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); } };
    window.__cap = (fn, re) => { const old = show; let got = null; show = function (t, x, o, ...m) { if (!got && (!re || re.test(String(t)))) got = { t, x, o: (o || []).map(z => ({ label: z.label, hint: z.hint || '', disabled: !!z.disabled, fn: z.fn })) }; return old.call(this, t, x, o, ...m); }; try { fn(); } finally { show = old; } let rows = null; try { rows = [...document.querySelectorAll('#modal .row273')].map(r => r.textContent); } catch (e) {} if (got) got.rows = rows; if ($('#modal').open) closeModal(); return got; };
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = () => { n++; return R(); }; return () => { Math.random = R; return n; }; };
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
    // Переезд в страну cc «как будто сейчас»: страна, город, история проживания (тот же путь, что recordResidence231).
    window.__moveTo = cc => { const from = s.country; s.country = cc; try { s.housing.country = cc; s.housing.city = countries[cc].city; } catch (e) {} for (const p of s.people) if (p.role === 'Партнер') p.country = cc; path16().residenceHistory.push({ country: cc, from: s.clock.ticks, basis: 'Переезд' }); try { recordResidence231(from); } catch (e) {} };
  });
  return { pg, ctx, errors };
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без migr332*.js' : 'код: migr332*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 0. Подключение ----------
    {
      const ORD = require('./order_check');
      const order = ORD.scripts(INDEX0);
      const d = order.indexOf('migr332-data.js'), j = order.indexOf('migr332.js'), f90 = order.indexOf('fixes27590-data.js'), k = order.indexOf('forks306.js');
      const after = Math.max(order.indexOf('habits2811.js'), ...order.filter(f => /^country331/.test(f)).map(f => order.indexOf(f)));
      check(BASE || d === after + 1 && j === d + 1 && f90 > j && k > j && ORD.tail(order, j, k), '0. migr332-data.js и migr332.js — после habits2811/country331, перед fixes27590*.js и forks306.js', order.slice(Math.max(0, after - 1), f90 + 2));
      const raw = D('offline-assets.json'), off = JSON.parse(raw);
      check(BASE || ['migr332.js', 'migr332-data.js'].every(f => off.includes(f)) && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: оба файла, по алфавиту');
      check(BASE || /life-offline-317\.(8[1-9]|9\d)/.test(D('offline-worker.js')), '0. имя кэша поднято (life-offline-317.81 или новее)');
      const dd = D('director277-data.js');
      check(BASE || dd.includes("['sketch',{fn:'migr332',re:/^(Первые месяцы|Свои места) · /}]") && /shock332:\d+,home332:\d+/.test(dd), '0. director277-data.js: класс записей (источник migr332) и промежутки мыслей');
      check(BASE || /director277-data\.js\?v=317\.(8[1-9]|9\d)/.test(INDEX0), '0. director277-data.js ?v=317.81 или новее');
      const ta = D('tools/text_audit.py');
      check(BASE || /LIVE_DATA = \{[^}]*'migr332-data\.js'/.test(ta) && /MARKUP_FILES = \{[^}]*'migr332-data\.js'/.test(ta), '0. migr332-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
      const src = BASE ? '' : (D('migr332.js') + D('migr332-data.js')).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random\s*\(/.test(src) && !/\(\?<[!=]/.test(src), '0. новый код случайных чисел игры не бросает, без lookbehind');
      check(BASE || /migr332/.test(D('CLAUDE.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-332.txt')) && fs.existsSync(path.join(ROOT, 'docs/plans/migrants/texts-332.md')), '0. CLAUDE.md, CHANGES-332.txt, docs/plans/migrants/texts-332.md');
    }

    // ---------- 1–3, 5–8: взрослая жизнь в Германии ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'de', mode: 'local' });
      const r = await ev(pg, () => {
        const out = {};
        const CC = Object.keys(countries);
        out.nCountries = CC.length;
        // --- 1. таблицы ---
        out.pmjAll = CC.every(cc => migr332Pmj[cc] && /^[ABC]$/.test(migr332Pmj[cc].c) && migr332Pmj[cc].src && migr332Pmj[cc].m > 0);
        out.citAll = CC.every(cc => migr332Cit[cc] && /^[ABC]$/.test(migr332Cit[cc].c) && migr332Cit[cc].exam && migr332Cit[cc].dual);
        out.genAll = CC.every(cc => migr332Gen[cc]);
        const OLD = 'nl rs ru us br jp fr es de uk ca kr cn mx'.split(' '), LATE = 'it au tr za th no in id eg ma pl'.split(' ');
        out.old14 = OLD.every(cc => migr332Pmj[cc].old && migr332Pmj[cc].m === 60 && migr332Pmj[cc].fee === .01 && !migr332Pmj[cc].lang);
        out.late11 = LATE.every(cc => !migr332Pmj[cc].old);
        // --- 2. ПМЖ ---
        s.age = 30; s.birthYear = s.year - 30;
        const cmp = [], keepC = [...s.citizenships]; s.citizenships = ['ru'];
        for (const cc of ['nl', 'es', 'it', 'tr', 'no']) {
          __moveTo(cc);
          path16().permits.push({ country: cc, basis: 'work', work: true, study: true, expires: s.clock.ticks + 60 });
          const a = B332.settlementQuote124(), b = settlementQuote124();
          cmp.push({ cc, base: { req: a.required, fee: a.fee, r: a.reasons }, now: { req: b.required, fee: b.fee, r: b.reasons } });
        }
        out.cmp = cmp; s.citizenships = keepC;
        // settle124 спишет то, что на кнопке (поздняя страна, срок прожит, язык есть)
        __moveTo('tr'); path16().permits.push({ country: 'tr', basis: 'work', work: true, study: true, expires: s.clock.ticks + 200 });
        s.clock.ticks += 97; try { s.family17.citizenship231.since = s.clock.ticks - 97; } catch (e) {}
        s.cash = c().cost * 3;
        const q = settlementQuote124(), cash0 = s.cash, ok = settle124('tr');
        out.settle = { ok, reasons: q.reasons, fee: q.fee, paid: Math.round((cash0 - s.cash) * 100) / 100, perm: path16().permits.some(p => p.country === 'tr' && p.permanent) };
        return out;
      });
      check(!r.error, '1–2. прогон без ошибок', r.error || '');
      if (!r.error) {
        check(BASE || r.pmjAll && r.citAll && r.genAll && r.nCountries === 25, '1. ПМЖ, гражданство и падежи — на все 25 стран, уверенность A/B/C и источник', r);
        check(BASE || r.old14 && r.late11, '1. первые 14 — прежнее правило ПМЖ (5 лет, 1%, без языка), поздние 11 — своё');
        const same = r.cmp.filter(x => ['nl', 'es'].includes(x.cc)).every(x => JSON.stringify(x.base) === JSON.stringify(x.now));
        check(same, '2. у первых 14 settlementQuote124 — как до 332', r.cmp);
        const it = r.cmp.find(x => x.cc === 'it'), tr = r.cmp.find(x => x.cc === 'tr'), no = r.cmp.find(x => x.cc === 'no');
        check(BASE || it.now.req === 60 && it.now.r.some(x => /язык от A2/.test(x)) && tr.now.req === 96 && no.now.req === 36 && tr.now.r.some(x => /ещё 96 мес/.test(x)), '2. поздние страны: свой срок (Турция 8 лет, Норвегия 3 года) и язык (Италия A2)', r.cmp.filter(x => !['nl', 'es'].includes(x.cc)));
        check(r.settle.ok && r.settle.perm && Math.abs(r.settle.paid - r.settle.fee) < 0.01, '2. settle124 списывает ровно сбор с кнопки', r.settle);
      }
      // --- 3, 5. гражданства и путь ---
      const r3 = await ev(pg, () => {
        const out = {};
        out.cits = [...s.citizenships]; out.claims = s.identity17?.citizenshipClaims166;
        out.why = citizenWhy332().map(x => x.kind + ':' + x.cc);
        out.hint = bioRows().find(r => r[0] === 'citizenship')?.[3];
        try { render(); render(); } catch (e) {}
        const sn = SNAP(); const R = __rand();
        try { render(); } catch (e) { out.renderErr = String(e); }
        let dossier = ''; try { dossier = dossierView87(); } catch (e) { out.dossErr = String(e); }
        out.dossCard = /class="dossier-card87 migr332"/.test(dossier);
        try { bioRows(); citizenWhy332(); } catch (e) {}
        out.renderWrites = SNAP() !== sn ? __diff(sn, SNAP()) : null; out.renderRand = R();
        const w = __cap(() => bioDetail('citizenship'), /Гражданства/);
        out.win = w && { t: w.t, o: w.o.map(o => o.label), rows: w.rows };
        // Натурализация в Турции (из Германии, обе допускают двойное) — строка «Натурализация»; потом Япония (заменяет) — «Прежнее»
        __moveTo('tr'); s.clock.ticks += 70; s.family17.citizenship231.since = s.clock.ticks - 70;
        naturalize231(s, 'tr', false);
        out.afterTr = [...s.citizenships]; out.whyTr = citizenWhy332().map(x => x.kind + ':' + x.cc);
        __moveTo('jp'); s.clock.ticks += 70; s.family17.citizenship231.since = s.clock.ticks - 70;
        // Путь в Японии до натурализации: срок, язык, прежнее «придётся отказаться»
        const nq = naturalizationQuote45(), sq = settlementQuote124();
        try { render(); render(); } catch (e) {}
        const sn2 = SNAP(); const R2 = __rand();
        const p = __cap(() => citizenPath332(), /Путь к гражданству/);
        out.pathWrites = SNAP() !== sn2 ? __diff(sn2, SNAP()) : null; out.pathRand = R2();
        out.path = p && { o: p.o.map(o => o.label), rows: p.rows, x: p.x };
        out.nq = { req: nq.required, replace: nq.replace }; out.sq = { req: sq.required };
        naturalize231(s, 'jp', false);
        out.afterJp = [...s.citizenships]; out.whyJp = citizenWhy332().map(x => x.kind + ':' + x.cc);
        const p2 = __cap(() => citizenPath332(), /Путь к гражданству/);
        out.path2 = p2 && { rows: p2.rows, x: p2.x };
        return out;
      });
      check(!r3.error, '3, 5. прогон без ошибок', r3.error || '');
      if (!r3.error) {
        check(BASE || r3.why.length && r3.why.every(x => !/^start/.test(x)) && /descent:de/.test(r3.why.join()), '3. местная семья в Германии: гражданство «от родителей»', r3);
        check(BASE || /Германия — от родителей/.test(r3.hint || ''), '3. подсказка строки «Гражданство» в профиле — откуда', r3.hint);
        check(BASE || r3.win && r3.win.t === 'Гражданства' && r3.win.rows && r3.win.rows.some(x => /Германия/.test(x)), '3. нажатие на «Гражданство» — окно «Гражданства»', r3.win);
        check(BASE || r3.dossCard, '3. досье — карточка «Гражданства»');
        check(!r3.renderWrites && !r3.renderErr && !r3.dossErr && r3.renderRand === 0, '3. отрисовка профиля и досье не пишет и не бросает', r3);
        check(BASE || r3.afterTr.includes('de') && r3.afterTr.includes('tr') && r3.whyTr.includes('nat:tr') && r3.whyTr.includes('descent:de'), '3. натурализация — строка «Натурализация», прежнее остаётся', r3);
        check(BASE || r3.afterJp.join() === 'jp' && r3.whyJp.includes('nat:jp') && r3.whyJp.includes('lost:de') && r3.whyJp.includes('lost:tr'), '3. Япония заменяет: прежние — «Прежнее» с причиной', r3);
        const rows = (r3.path?.rows || []).join(' | ');
        check(BASE || r3.path && /Шкала/.test(rows) && /Гражданство/.test(rows) && /Язык/.test(rows) && /Экзамен/.test(rows) && /Прежнее гражданство.*придётся отказаться/.test(rows) && /Что даёт/.test(rows), '5. «Путь к гражданству»: шкала, срок, язык, экзамен, прежнее, что даёт', rows);
        check(BASE || r3.nq.replace === true, '5. «придётся отказаться» = решение naturalizationQuote45 (replace)', r3.nq);
        check(BASE || r3.path && r3.path.o.includes('Постоянное проживание') && r3.path.o.includes('Гражданство'), '5. кнопки — в прежние окна ПМЖ и гражданства', r3.path?.o);
        check(!r3.pathWrites && r3.pathRand === 0, '5. окно пути не пишет и не бросает', r3.pathWrites);
        check(BASE || r3.path2 && /Что даёт/.test((r3.path2.rows || []).join()) && !/Шкала/.test((r3.path2.rows || []).join()), '5. гражданину — только «что даёт»', r3.path2);
      }
      // --- 6, 7. адаптация ---
      const r6 = await ev(pg, () => {
        const out = {};
        // Испания — чужая: шок. Партнёра нет — шанс полный.
        s.people = s.people.filter(p => p.role !== 'Партнер');
        __moveTo('es'); const t0 = s.clock.ticks;
        // мама осталась дома (Япония — прежняя страна), давно без связи
        const mom = s.people.find(p => p.role === 'Мать'); if (mom) { mom.alive = true; mom.country = 'jp'; mom.city18 = countries.jp.city; mom.contactTick05 = -100; if (mom.social17) mom.social17.last = -100; mom.personalLast27527 = -100; mom.lastVisit = s.year - 3; }
        const R = __rand(); const moods = [], logs = [];
        s.mood = 60;
        for (let m = 1; m <= 12; m++) { s.clock.ticks = t0 + m; const n0 = s.log.length; __room(); month332(); moods.push(s.mood); logs.push(...s.log.slice(0, s.log.length - n0).map(e => m + ':' + e.title)); }
        out.rand = R(); out.moods = moods; out.logs = logs;
        // мысли: шок и дом
        s.clock.ticks = t0 + 4;
        out.momDbg = mom && { c: mom.country, hc: homeCountry332(), tick: contactTick27527(mom), now: s.clock.ticks, arch: typeof archived27527 === 'function' && archived27527(mom), kin: kinTree27590(mom), lv: mom.lastVisit, age: mom.age, alive: mom.alive };
        const cands = thoughtCands332();
        out.cands = cands.map(c => c.src); out.acts = cands.map(c => acts332({ ...c.make(), src: c.src, key: c.key }).map(o => o.label));
        // родная страна: шок не бывает
        out.homeShock = (() => { const keepB = s.birthCountry; s.birthCountry = 'es'; const a = shockNow332(); s.birthCountry = keepB; return a; })();
        // старое сохранение: переезд до первого месяца с 332 — ничего
        s.migr332.base = t0 + 1; s.clock.ticks = t0 + 3; const n1 = s.log.length, m0 = s.mood; month332(); out.oldSave = { logs: s.log.length - n1, mood: s.mood - m0 };
        return out;
      });
      check(!r6.error, '6–7. прогон без ошибок', r6.error || '');
      if (!r6.error) {
        note('настроение по месяцам: ' + r6.moods.join(' ') + ' · записи: ' + r6.logs.join(', '));
        check(BASE || r6.moods[5] < 60 && r6.moods[1] === 60, '6. шок: настроение падает в 3–6 месяцы, не раньше', r6.moods);
        check(BASE || r6.logs.some(x => /^3:Первые месяцы · Испания/.test(x)) && r6.logs.some(x => /^11:Свои места · Испания/.test(x)), '6. «Первые месяцы · Испания» (3-й месяц) и «Свои места» (11-й)', r6.logs);
        check(r6.rand === 0, '6. шок и записи не тратят Math.random', r6.rand);
        check(BASE || !r6.homeShock, '6. в стране рождения шока нет');
        check(BASE || r6.oldSave.logs === 0 && r6.oldSave.mood === 0, '6. переезд до 332 (старое сохранение) — без шока задним числом', r6.oldSave);
        check(BASE || r6.cands.includes('shock332') && r6.cands.includes('home332'), '7. мысли: чужая страна и близкие дома', [r6.cands, r6.momDbg]);
        check(BASE || r6.acts.flat().some(x => /^Созвониться · /.test(x)) && r6.acts.flat().some(x => /^Написать · /.test(x)) && r6.acts.flat().includes('Языки'), '7. кнопки мыслей: «Созвониться», «Написать», «Языки»', r6.acts);
      }
      // --- 8. месяцы и продолжение ---
      const r8 = await ev(pg, () => {
        const out = {};
        try { for (let i = 0; i < 14; i++) __month(); } catch (e) { out.err = String(e && e.stack || e).slice(0, 400); }
        out.bad = __bad();
        // продолжение: человек, родившийся в США
        const R = s.people.find(p => p.alive && p.id !== 'player' && p.age >= 18);
        if (R && typeof transformLife274 === 'function') {
          const F = JSON.parse(JSON.stringify(s)); delete F.migr332;
          const kb = R.birthCountry, kc = R.citizenships; R.birthCountry = 'us'; R.citizenships = ['de'];
          try { transformLife274(F, s, R); } catch (e) { out.tErr = String(e).slice(0, 200); }
          R.birthCountry = kb; R.citizenships = kc;
          out.heir = { st: F.migr332, cits: F.citizenships };
        }
        return out;
      });
      check(!r8.error && !r8.err, '8. 14 месяцев без ошибок', r8.err || r8.error || '');
      check(!(r8.bad || []).length, '8. NaN нет', r8.bad);
      check(BASE || r8.heir && r8.heir.st?.heir && r8.heir.cits.includes('us'), '8. продолжение 274: состояние заново, гражданство по месту рождения', r8.heir || r8.tErr);
      check(!errors.length, 'ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 3, 4. новая жизнь у мигрантов в США: место рождения и родители; подпись режима ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'us', mode: 'migrant', age: '18', seed: 3321 });
      const r = await ev(pg, () => {
        const out = { cits: [...s.citizenships], why: citizenWhy332().map(x => x.kind + ':' + x.cc), notes: citizenWhy332().map(x => x.note) };
        out.born = (() => { try { return dossierBirthStory87(dossier87().birth); } catch (e) { return 'ERR ' + e; } })();
        // подпись режима
        s = null; intro();
        const sel = document.getElementById('familyOrigin17'), cs = document.getElementById('country'), h = () => document.getElementById('familyOriginHint332')?.textContent || '';
        sel.value = 'migrant'; cs.value = 'us'; sel.dispatchEvent(new Event('change')); out.hUs = h();
        cs.value = 'de'; cs.dispatchEvent(new Event('change')); out.hDe = h();
        sel.value = 'local'; sel.dispatchEvent(new Event('change')); out.hLocal = h();
        return out;
      });
      check(!r.error, '3–4. прогон без ошибок', r.error || '');
      if (!r.error) {
        check(BASE || r.cits.includes('us') && r.why.includes('soil:us') && r.why.some(x => /^descent:/.test(x)), '3. мигранты в США: «по месту рождения» и «от родителей»', r);
        check(BASE || /приехал[а]? из /.test(r.born), '3. «Семья, в которой вы родились» — откуда приехали родители', r.born);
        check(BASE || /место рождения/.test(r.hUs) && /В США|в США/.test(r.hUs) && /позже/.test(r.hDe) && /по рождению/.test(r.hLocal), '4. подпись режима меняется с режимом и страной', [r.hUs, r.hDe, r.hLocal]);
      }
      check(!errors.length, 'ошибок страницы нет (США)', errors.slice(0, 3));
      await ctx.close();
    }
  } finally { await browser.close(); }
  console.log('\n' + pass + ' ok, ' + fail + ' fail');
  process.exit(fail ? 1 : 0);
})();
