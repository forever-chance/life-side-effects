// Проверки сборки 438 «Черты, которые молчат, и профессия партнёра» (fixes438-data.js, fixes438.js).
//   node tools/verify438_traits.js            — с индексом цен 294
//   INF=off node tools/verify438_traits.js    — без индекса
//   BASE=1 — index.html без fixes438*.js: проверки сборки падают.
//   MONTHS=36; ONLY=0,1,2,3,4,5 — разделы.
//  0. Подключение: порядок, офлайн, кэш 317.294, build414, CLAUDE.md, CHANGES-438.txt, LIVE_DATA, director277-data.
//  1. Без флага __fix438On под webdriver — s побайтово как без файлов 438 (ru с рождения, de с 18).
//  2. С флагом: черты 277.2.1 в каталоге, у каждой черты каталога есть ключ trait2772, карточки без «Пока только
//     характер», детские реплики 275.41, пары 275.65 (разные знаки одного ключа — в запрете, у пары — текст).
//  3. Эффекты: застенчивый — симпатия и собеседование ниже; активный — потолок здоровья +1; властный — уговор чаще,
//     напряжение после; принципиальный — слово; бунтарь — у родителей; консервативный — переезд; перфекционист — проект;
//     сцены партнёра (романтик, властный — «Поговорить» число = исход, активный).
//  4. Профессия партнёра: лицензируемая — допуск, работа не по профессии, своя по сроку; месяц = stage438; доход на тике
//     прогноза = доход месяца; строка карточки.
//  5. Жизни с флагом: ru, de, ph — MONTHS мес. без NaN и ошибок.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const order = require('./order_check.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' };
const BASE = process.env.BASE === '1', INF = process.env.INF || '';
const MONTHS = +(process.env.MONTHS || 36);
const ONLY = process.env.ONLY ? process.env.ONLY.split(',').map(Number) : null;
const on = n => !ONLY || ONLY.includes(n);
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const INDEX0 = D('index.html');
const STRIP = i => i.replace(/<script src="fixes438(-data)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? STRIP(INDEX0) : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };

(async () => {
  console.log((BASE ? 'BASE: без fixes438*.js' : 'код: fixes438*.js') + (INF ? ' · INF=off' : ' · с индексом'));
  if (on(0)) {
    const names = order.scripts(INDEX);
    const i = names.indexOf('fixes438-data.js'), j = names.indexOf('fixes438.js');
    check(i > 0 && j === i + 1 && i > names.indexOf('fixes433.js') && j < names.indexOf('fixes27590-data.js'), '0. fixes438-data.js и fixes438.js — после fixes433.js, перед fixes27590*.js');
    check(i > 0 && order.tail(names, j, names.indexOf('fixes27590-data.js')) && order.major('fixes438.js') === 438, '0. order_check: порядок допустим, LATE.fixes438 = 438');
    check(+((D('offline-worker.js').match(/'life-offline-317\.(\d+)'/) || [])[1] || 0) >= 294, '0. кэш офлайн — 317.294 и новее');
    const raw = D('offline-assets.json'), assets = JSON.parse(raw);
    check(assets.includes('fixes438.js') && assets.includes('fixes438-data.js') && JSON.stringify([...assets].sort()) === raw, '0. offline-assets.json: оба файла, по алфавиту');
    check(+((D('launch414-data.js').match(/build414=\{name:'(\d+)'/) || [])[1] || 0) >= 438, '0. build414 — 438 и новее');
    const top = D('docs/CLAUDE-full.md').split('\n## ')[0];
    check(/(Текущая сборка —|до неё) 438 «Черты, которые молчат/.test(top) && /до неё 436 «Общий помощник шанса/.test(top), '0. CLAUDE.md: верхняя строка — 438 в цепочке, 436 после');
    check(fs.existsSync(path.join(ROOT, 'CHANGES-438.txt')), '0. CHANGES-438.txt');
    check(/'fixes438-data\.js'/.test(D('tools/text_audit.py')), '0. fixes438-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
    const dd = D('director277-data.js');
    check(/romantic2772='answer'/.test(dd) && /bossy2772='answer'/.test(dd) && /thought277\.own\.shy438/.test(dd) && /fn:'fix438'/.test(dd), '0. director277-data.js: классы сцен, мысли и записи 438');
    const code = fs.existsSync(path.join(ROOT, 'fixes438.js')) ? D('fixes438.js') : '';
    check(code && !/^(let|var)\s/m.test(code) && !/Math\.random/.test(code), '0. без верхних let/var и без Math.random');
  }

  const browser = await chromium.launch();
  async function page({ index = INDEX, flag = false, seed = 438 } = {}) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
    await ctx.addInitScript(([inf, fl]) => { if (inf === 'off') window.__inf294Off = true; if (fl) window.__fix438On = true; }, [INF, flag]);
    await ctx.route('**/*', r => {
      const u = new URL(r.request().url());
      if (u.hostname !== 'game.local') return r.abort();
      const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
      if (rel === 'index.html') return r.fulfill({ status: 200, body: index, headers: { 'content-type': 'text/html' } });
      if (rel === 'offline-game.js') return r.fulfill({ status: 200, body: '', headers: { 'content-type': 'text/javascript' } });
      const f = path.join(ROOT, rel);
      if (!f.startsWith(ROOT) || !fs.existsSync(f) || /\.(webp|png|jpg)$/.test(rel)) return r.fulfill({ status: 404, body: '' });
      r.fulfill({ status: 200, body: fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
    });
    await det.install(ctx, { seed });
    const pg = await ctx.newPage(); const errors = [];
    pg.on('pageerror', e => errors.push(String(e.message)));
    await pg.goto('http://game.local/index.html');
    await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
    return { ctx, pg, errors };
  }
  const born = ([seed, country, age, gender]) => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    const sel = document.getElementById('country');
    if (![...sel.options].some(o => o.value === country)) { const o = document.createElement('option'); o.value = country; sel.appendChild(o); }
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', age); set('gender', gender); set('name', '');
    if (window.__detBirth) __detBirth(seed);
    start(); if (window.__detAfter) __detAfter();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    window.__month = () => {
      if ($('#modal').open) closeModal(); s.pending = []; s.clock.running = false; advanceMonth(); s.pending = []; if ($('#modal').open) closeModal();
      if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); }
    };
    window.SNAP = () => JSON.stringify(s, (k, v) => (k === 'choiceActive' || k === 'savedAt' || k === 'portrait33' || k === 'appearance49' || k === 'visual49') ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__bad = () => { const out = []; (function w(o, p, d) { if (d > 9 || !o || typeof o !== 'object') return; for (const k of Object.keys(o)) { const v = o[k]; if (typeof v === 'number' && Number.isNaN(v)) out.push(p + '.' + k); else if (v && typeof v === 'object') w(v, p + '.' + k, d + 1); } })(s, 's', 0); return out.slice(0, 8); };
    return s.country;
  };
  try {
    // ---------- 1. Без флага — побайтово ----------
    if (on(1)) {
      for (const [k, life] of [['ru', '0', 'f'], ['de', '18', 'm']].entries()) {
        const seed = 4380 + k;
        const run = async idx => {
          const { ctx, pg, errors } = await page({ index: idx, seed });
          const ok = await pg.evaluate(born, [seed, ...life]).catch(e => 'ERR ' + e.message);
          const snaps = ok !== life[0] ? ['ERR ' + ok] : await pg.evaluate(n => { const out = [SNAP()]; for (let i = 0; i < n; i++) { __month(); if (i % 12 === 11 || i === n - 1) out.push(SNAP()); } return out; }, MONTHS).catch(e => ['ERR ' + e.message]);
          await ctx.close(); return { snaps, errors };
        };
        const a = await run(STRIP(INDEX0)), b = await run(INDEX);
        let where = '';
        const eq = a.snaps.length === b.snaps.length && a.snaps.every((x, i) => { if (x === b.snaps[i]) return true; if (!where) { let j = 0; while (j < x.length && x[j] === b.snaps[i][j]) j++; where = 'снимок ' + i + ': …' + x.slice(Math.max(0, j - 120), j + 80); } return false; });
        check(eq && !/^ERR/.test(a.snaps[0]), '1. ' + life[0] + ', ' + life[1] + ' лет: без флага ' + MONTHS + ' мес. — s побайтово как без файлов 438', where || a.snaps[0].slice(0, 200));
        check(!b.errors.length, '1. ' + life[0] + ': без ошибок страницы', b.errors.slice(0, 3));
      }
    }
    // ---------- 2–4. С флагом ----------
    if (on(2) || on(3) || on(4)) {
      const { ctx, pg, errors } = await page({ flag: true, seed: 4385 });
      await pg.evaluate(born, [4385, 'ru', '18', 'f']);
      const r = await pg.evaluate(() => {
        const out = {};
        try {
          // 2. Каталог и таблицы.
          const cat = characterCatalog43.map(x => x.id);
          out.newTraits = ['trait-48', 'trait-49', 'trait-50', 'trait-51'].every(id => cat.includes(id));
          out.names = ['trait-48', 'trait-49', 'trait-50', 'trait-51'].map(id => characterCatalog43.find(x => x.id === id)?.name).join(',');
          out.silent = cat.filter(id => !Object.keys(traitFx2772[id] || {}).length);
          out.cards = cat.filter(id => !traitCard2772[id] || /Пока только характер/.test(traitCard2772[id]));
          out.kid = cat.filter(id => !(childQuotes27541[id] && childQuotes27541[id].kid?.length >= 2 && childQuotes27541[id].teen?.length >= 2));
          const sign = (k, v) => traitKeys2772[k]?.type === 'mul' ? Math.sign(v - 1) : Math.sign(v);
          const list = conflictList27565(), listed = (a, b) => list.some(p => p.includes(a) && p.includes(b));
          const bad = [];
          for (let i = 0; i < cat.length; i++) for (let j = i + 1; j < cat.length; j++) {
            const A = traitFx2772[cat[i]] || {}, B = traitFx2772[cat[j]] || {};
            for (const k of Object.keys(A)) if (k in B && sign(k, A[k]) * sign(k, B[k]) < 0 && !listed(cat[i], cat[j])) bad.push(cat[i] + '+' + cat[j] + ':' + k);
          }
          out.conflicts = bad;
          out.mix = cfg438.opposed.every(([a, b]) => mixMap27565.get([a, b].sort().join('|'))?.text) && cfg438.opposed.every(([a, b]) => listed(a, b));
          // Выдача новым людям: несочетаемых пар нет, новые черты встречаются.
          let seen = 0, pairs = 0;
          for (let i = 0; i < 1500; i++) { const p = { id: 'x438-' + i, age: 30, gender: i % 2 ? 'f' : 'm' }; const ids = characterData43(p).ids; if (ids.some(x => ['trait-48', 'trait-49', 'trait-50', 'trait-51'].includes(x))) seen++; for (const a of ids) for (const b of ids) if (a < b && list.some(q => q.includes(a) && q.includes(b))) pairs++; }
          out.give = { seen, pairs };
          out.labelF = characterLabels43({ gender: 'f', traitsOpen2772: 1, character43: { ids: ['trait-48', 'trait-49', 'trait-50', 'trait-51'] } }).join(',');

          // 3. Эффекты.
          const setT = ids => { s.character43 = s.character43 || { ids: [], quote: null, nextAge: 99, rotations: 0, history: [] }; s.character43.ids = ids; };
          const keep = JSON.parse(JSON.stringify(s.character43 || null));
          const P0 = s.people.find(p => p.alive && p.id !== 'player' && p.age >= 18) || s.people[0];
          setT(['trait-11']); const sp0 = spark316(P0).p, od0 = odds299('ru', .6, {}).interview, hc0 = healthCeiling259();
          setT(['trait-49']); const sp1 = spark316(P0).p, od1 = odds299('ru', .6, {}).interview, f1 = spark316(P0).f.some(x => x[0] === 'shy438');
          setT(['trait-48']); const age0 = s.age; s.age = 70; const hc1 = healthCeiling259(); setT(['trait-11']); const hc0b = healthCeiling259(); s.age = age0;
          out.shy = { sp0, sp1, od0, od1, f1 };
          out.active = [hc0b, hc1];
          // Властный: уговор партнёра.
          let P = currentPartner();
          if (!P) { P = P0; P.role = 'Партнер'; P.cohabit = true; P.alive = true; }
          setT([]); const p0 = persuade27586(P, 'stay', { key: 't438' });
          setT(['trait-51']); const p1 = persuade27586(P, 'stay', { key: 't438' });
          out.boss = { y0: p0.yes, y1: p1.yes, tag: p1.boss438, sum: Math.abs(p1.yes + p1.comp + p1.no - 1) < .002, outOk: p1.out === (p1.r < p1.yes ? 'yes' : p1.r < p1.yes + p1.comp ? 'comp' : 'no') };
          const st0 = P.inner?.strain || 0; commitPersuade27586(P, { ...p1, out: 'yes' }); out.boss.strain = (P.inner?.strain || 0) - st0;
          // Принципиальный.
          setT(['trait-08']); let m0 = s.mood = 50; log('Слово сдержано · ' + P.name, 'Тест.', 'Тест'); out.kept = s.mood - m0;
          s.mood = 50; log('Слово не сдержано · ' + P.name, 'Тест.', 'Тест'); out.broken = s.mood - 50;
          // Месяц: бунтарь у родителей, консервативный и переезд, активный без выходов.
          st438(); const z = s.fix438, T = s.clock.ticks;
          setT(['trait-36']); s.housing.mode = 'parents'; z.rebel = -99; s.mood = 50; month438(); out.rebel = s.mood - 50;
          setT(['trait-37']); const bc0 = s.birthCountry; s.birthCountry = 'de'; z.cc = 'xx'; s.mood = 50; month438(); out.cons = s.mood - 50; out.consT = z.cons === T;
          s.birthCountry = s.country; z.cc = 'xx'; s.mood = 50; month438(); out.consHome = s.mood - 50; s.birthCountry = bc0;
          setT(['trait-48']); z.out = T - 5; z.idle = -99; s.mood = 50; month438(); out.idle = s.mood - 50;
          // Перфекционист: проект кажется провалом — доля около p.
          setT(['trait-07']); let fails = 0, n = 0;
          for (let i = 0; i < 400; i++) { const t = { id: 'pt438-' + i, kind: 'overtime', projectTitle: 'Отчёт · x · ' + i, state: 'active' }; if (h438('perf|' + t.id) < cfg438.perf.p) fails++; n++; }
          out.perf = fails / n;
          // Сцены партнёра.
          s.pending = [];
          const st = traits2772(); st.since = T - 100; st.scenes = []; st.last = {}; st.kinds = {};
          P.character43 = { ids: ['trait-50'], quote: null, nextAge: 99, rotations: 0, history: [] }; P.cohabit = true; P.alive = true; P.age = Math.max(P.age, 25);
          z.dt = {}; z.t0 = T - 20;
          let got = null;
          for (let k = 0; k < 400 && !got; k++) { scenes438(z, T + k); got = s.pending.find(q => q.type === 'romantic2772'); if (!got) { st.last = {}; } }
          out.romantic = !!got;
          if (got) { s.pending = [got]; resolvePending(); out.romWin = $('#modal').open && /давно никуда/.test($('#modal').textContent); if ($('#modal').open) closeModal(); }
          s.pending = []; st.last = {}; st.kinds = {}; st.scenes = [];
          P.character43.ids = ['trait-51']; got = null;
          for (let k = 0; k < 600 && !got; k++) { scenes438(z, T + k); got = s.pending.find(q => q.type === 'bossy2772'); if (!got) { st.last = {}; st.kinds = {}; } }
          out.bossy = !!got;
          if (got) {
            s.pending = [got]; resolvePending();
            const btn = [...document.querySelectorAll('#modal button')].find(b => /Поговорить/.test(b.textContent));
            const c = chance436('438|boss|' + P.id + '|' + got.t, bossOdds438(P));
            out.bossHint = btn ? btn.textContent : '';
            out.bossPct = btn && btn.textContent.includes(c.pct);
            const s0 = P.inner?.strain || 0; if (btn) btn.click();
            const ds = (P.inner?.strain || 0) - s0;
            out.bossOut = c.ok ? ds <= 0 && (s.fix438.boss[P.id] || 0) > T : ds > 0;
            if ($('#modal').open) closeModal();
          }
          s.pending = []; st.last = {}; st.kinds = {}; st.scenes = [];
          P.character43.ids = ['trait-48']; got = null;
          for (let k = 0; k < 600 && !got; k++) { scenes438(z, T + k); got = s.pending.find(q => q.type === 'active2772'); if (!got) { st.last = {}; st.kinds = {}; } }
          out.activeScene = !!got; s.pending = [];
          // Мысли: застенчивый герой.
          setT(['trait-49']);
          const fr = s.people.find(p => p.alive && p.id !== 'player' && p.id !== P.id) || null;
          if (fr) { fr.role = 'Друг'; fr.country = s.country; fr.city18 = residenceCity(); fr.age = Math.max(16, fr.age); fr.contactTick05 = T - 10; if (fr.social17) delete fr.social17.last; delete fr.personalLast27527; delete fr.return27527; delete fr.lastVisit; fr.since27527 = T - 10; }
          out.shyDbg = fr ? { ppl: shyPeople438().map(p => p.id), c: contact438(fr), T, arch: typeof archived27527 === 'function' && archived27527(fr), role: fr.role, age: fr.age } : null;
          const cands = candidateList2771().filter(c => c.src === 'shy438');
          out.shyThought = cands.length > 0;
          if (cands.length) { const cur = { src: 'shy438', key: cands[0].key, ...cands[0].make() }; const acts = acts2771(cur); out.shyActs = acts.length === 1 && /Встречи · /.test(acts[0].label); }
          s.character43 = keep;

          // 4. Профессия партнёра.
          const lic = professions16.find(p => p.license && !p.remote);
          const job = { profession: lic.id, title: lic.title, incomeRatio: lic.salary || 1.2, months: 30 };
          P.country = 'ru'; P.cohabit = true; P.bio27 = null; P.agency55 = P.agency55 || { job: null, history: [], interests: [] }; P.agency55.job = { ...job }; P.occupation = job.title;
          delete P.job27578; delete P.languages54; P.birthCountry = 'ru';
          const plan = jobPlan27578(P, { country: 'de', city: 'Берлин' });
          out.plan = plan;
          s.country = 'de'; s.housing.city = 'Берлин'; if (s.city18 !== undefined) s.city18 = 'Берлин';
          const T0 = s.clock.ticks;
          out.text = jobText27578(P, { country: 'de', city: residenceCity() });
          const res = joinMate27578(P);
          const j = P.job27578;
          out.join = { has: !!j, full: j?.full438, side: !!j?.side438, lic: j?.lic438, at: j?.at, T0, res };
          out.row = mateRow438(P);
          // Стадии по тикам — то же, что поставит jobBack27578; доход на тике прогноза = доход месяца.
          const stages = [], mism = [];
          const sim = tk => { const keepT = s.clock.ticks; s.clock.ticks = tk; const deal = { lastIncome: -1 }; const cash = P.privateCash; let sal = null; try { partnerIncome54(P, deal); sal = deal.partnerSalary; } finally { P.privateCash = cash; s.clock.ticks = keepT; } return sal; };
          const pred = {}; for (let k = 0; k <= (j ? j.full438 - T0 + 2 : 0); k++) pred[T0 + k] = sim(T0 + k);
          for (let k = 0; j && k <= j.full438 - T0 + 2; k++) {
            const tk = T0 + k; s.clock.ticks = tk; jobBack27578();
            const now = P.agency55?.job || null;
            const want = stage438(P.job27578 || j, tk);
            stages.push(want + ':' + (now ? now.title : '—'));
            const deal = { lastIncome: -1 }, cash = P.privateCash; partnerIncome54(P, deal); P.privateCash = cash;
            if (Math.abs((deal.partnerSalary || 0) - (pred[tk] || 0)) > 1e-6) mism.push(tk + ':' + deal.partnerSalary + '≠' + pred[tk]);
          }
          s.clock.ticks = T0;
          out.stages = stages; out.mism = mism; out.after = !P.job27578 && P.agency55.job?.title === job.title;
          out.sideSal = j ? pred[j.at] : null; out.fullSal = j ? pred[j.full438] : null;
          // Повторный переезд в стадии «не по профессии» — профессия не теряется; возвращение на родину — без допуска.
          s.country = 'ru'; s.housing.city = residenceCity(); P.country = 'ru'; delete P.job27578; P.agency55.job = { ...job }; P.occupation = job.title; P.lic438 = [];
          s.country = 'de'; joinMate27578(P); const j2 = P.job27578;
          s.clock.ticks = j2.at; jobBack27578();
          const sideNow = P.agency55.job && P.agency55.job.side438;
          s.country = 'es'; joinMate27578(P); const j3 = P.job27578;
          out.second = { sideNow: !!sideNow, title: j3 && j3.job && j3.job.title, real: job.title, full: !!(j3 && j3.full438 != null) };
          s.country = 'ru'; const back = jobPlan27578(P, { country: 'ru', city: residenceCity() }); out.home = back;
          // Партнёр сам нашёл работу — доход на тике прогноза как без записи.
          P.job27578 = j3; P.agency55.job = { profession: null, title: 'Своя работа', incomeRatio: 1.1, months: 0 };
          const d1 = { lastIncome: -1 }, c1 = P.privateCash; partnerIncome54(P, d1); P.privateCash = c1;
          const keepJ = P.job27578; delete P.job27578; const d2 = { lastIncome: -1 }, c2 = P.privateCash; partnerIncome54(P, d2); P.privateCash = c2; P.job27578 = keepJ;
          out.own = [d1.partnerSalary, d2.partnerSalary];
          // Героя нет дома — сцены партнёра не приходят.
          const ha = window.heroAway416; window.heroAway416 = () => ({ why: 'service' });
          s.pending = []; st.last = {}; st.kinds = {}; st.scenes = []; P.character43.ids = ['trait-50']; z.dt = {};
          for (let k = 0; k < 300; k++) { scenes438(z, T + k); st.last = {}; }
          out.away = s.pending.filter(q => /2772$/.test(q.type)).length; s.pending = []; window.heroAway416 = ha;
          s.clock.ticks = T0;
        } catch (e) { out.err = String(e.stack || e.message).slice(0, 600); }
        return out;
      }).catch(e => ({ err: e.message }));
      if (on(2)) {
        check(!r.err && r.newTraits, '2. черты 277.2.1 в каталоге: ' + r.names, r.err || r);
        check(!r.err && r.silent && !r.silent.length, '2. у каждой черты каталога есть ключ trait2772', r.silent);
        check(!r.err && r.cards && !r.cards.length, '2. карточки: у всех черт, без «Пока только характер»', r.cards);
        check(!r.err && r.kid && !r.kid.length, '2. детские реплики 275.41 у всех черт (две и две)', r.kid);
        check(!r.err && r.conflicts && !r.conflicts.length && r.mix, '2. 275.65: один ключ в разные стороны — пара в запрете, у новых пар — текст', r.conflicts);
        check(!r.err && r.give && r.give.pairs === 0 && r.give.seen > 50, '2. выдача 1500 новым людям: несочетаемых пар нет, новые черты встречаются (' + (r.give && r.give.seen) + ')', r.give);
        check(!r.err && r.labelF === 'Активная,Застенчивая,Романтичная,Властная', '2. женские подписи', r.labelF);
      }
      if (on(3)) {
        check(!r.err && r.shy && r.shy.sp1 < r.shy.sp0 && r.shy.f1 && r.shy.od1 < r.shy.od0, '3. застенчивый: симпатия и собеседование ниже, строка «вы стесняетесь»', r.shy);
        check(!r.err && r.active && r.active[1] - r.active[0] === 1, '3. активный: потолок здоровья +1', r.active);
        check(!r.err && r.boss && r.boss.y1 > r.boss.y0 && r.boss.tag && r.boss.sum && r.boss.outOk && r.boss.strain > 0, '3. властный: «да» чаще, исход тем же броском, напряжение после уговора', r.boss);
        check(!r.err && r.kept === 1 && r.broken === -2, '3. принципиальный: слово сдержано +1, не сдержано −2', [r.kept, r.broken]);
        check(!r.err && r.rebel === -1 && r.cons === -3 && r.consT && r.consHome === 0 && r.idle === -1, '3. месяц: бунтарь у родителей −1, переезд консерватора −3 (на родину — 0), активный без выходов −1', [r.rebel, r.cons, r.consHome, r.idle]);
        check(!r.err && r.perf > .25 && r.perf < .45, '3. перфекционист: проект кажется провалом в доле около 35% (' + r.perf + ')', r.perf);
        check(!r.err && r.romantic && r.romWin, '3. сцена «давно никуда не ходили» у партнёра-романтика открывается', [r.romantic, r.romWin]);
        check(!r.err && r.bossy && r.bossPct && r.bossOut, '3. «Я уже договорился»: «Поговорить» — шанс chance436 на кнопке = исход', [r.bossHint, r.bossOut]);
        check(!r.err && r.activeScene, '3. активный партнёр зовёт в поход', r.activeScene);
        check(!r.err && r.shyThought && r.shyActs, '3. мысль застенчивого героя с кнопкой «Встречи · Имя»', [r.shyThought, r.shyActs, r.shyDbg]);
      }
      if (on(4)) {
        check(!r.err && r.plan && r.plan.lic && r.plan.full > r.plan.months && r.plan.side, '4. план: лицензируемая профессия в другой стране — допуск, своя работа позже, пока — не по профессии', r.plan);
        check(!r.err && r.join && r.join.has && r.join.lic && r.join.side && r.join.full === r.join.T0 + r.join.res.months, '4. переезд: запись 438 (срок, допуск, работа не по профессии)', r.join);
        check(!r.err && /допуск/.test(r.text || ''), '4. текст в окне переезда — про допуск', r.text);
        check(!r.err && /нужен допуск|не по профессии/.test(r.row || ''), '4. строка карточки «Работа после переезда»', r.row);
        check(!r.err && r.stages && r.stages.some(x => /^side:Работа не по профессии/.test(x)) && r.after, '4. месяцы: ищет → не по профессии → своя профессия; запись снята', r.stages);
        check(!r.err && r.mism && !r.mism.length, '4. доход партнёра на тике прогноза = доход месяца', r.mism);
        check(!r.err && r.second && r.second.sideNow && r.second.title === r.second.real && r.second.full, '4. второй переезд в стадии «не по профессии» — профессия сохраняется, план заново', r.second);
        check(!r.err && r.home && !r.home.lic, '4. на родину партнёра — без допуска', r.home);
        check(!r.err && r.own && r.own[0] === r.own[1], '4. сам нашёл работу — доход как без записи', r.own);
        check(!r.err && r.away === 0, '4. героя нет дома — сцены партнёра не приходят', r.away);
        check(!r.err && r.sideSal > 0 && r.fullSal > r.sideSal, '4. работа не по профессии платит меньше своей', [r.sideSal, r.fullSal]);
      }
      check(!errors.length, '2–4. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }
    // ---------- 5. Жизни с флагом ----------
    if (on(5)) {
      for (const [k, life] of [['ru', '0', 'f'], ['de', '18', 'm'], ['ph', '18', 'f']].entries()) {
        const seed = 4390 + k;
        const { ctx, pg, errors } = await page({ flag: true, seed });
        const ok = await pg.evaluate(born, [seed, ...life]).catch(e => 'ERR ' + e.message);
        const res = ok !== life[0] ? { err: ok } : await pg.evaluate(n => { for (let i = 0; i < n && !s.dead; i++) __month(); return { bad: __bad(), age: s.age }; }, MONTHS).catch(e => ({ err: e.message }));
        check(!res.err && !res.bad.length && !errors.length, '5. ' + life[0] + ', ' + life[1] + ' лет, с флагом: ' + MONTHS + ' мес. без NaN и ошибок', res.err || { bad: res.bad, err: errors.slice(0, 3) });
        await ctx.close();
      }
    }
  } finally { await browser.close(); }
  console.log('\n' + pass + ' ok, ' + fail + ' FAIL');
  process.exit(fail ? 1 : 0);
})();
