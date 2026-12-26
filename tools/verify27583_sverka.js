// Проверки сборки 275.83 «Сверка №10» (fixes27583-data.js, fixes27583.js; точечно — fixes27578.js, fixes27581.js, game.js,
// relationships.js, finale309.js, fixes27514.js, fixes27582.js и тексты данных 275.78–275.82).
//   node tools/verify27583_sverka.js            — с индексом цен 294
//   INF=off node tools/verify27583_sverka.js    — без индекса
//   BASE=1 — index.html без fixes27583*.js: проверки нового поведения этих файлов (1, 4, 5, 7) падают; правки старых
//   файлов (2, 3, 6, 8–10) BASE не выключает.
//  0. Подключение, тексты. 1. Лишнее происшествие черты: время после ответа идёт. 2. «Живут с вами» — дети из-за
//  границы к вам. 3. Второй родитель уехал за границу — дети с ним; старый переезд (мёртвый путь) не увозит ребёнка бывшего.
//  4. «Подождать · год» о ребёнке. 5. Брак бывшего после отката. 6. Тайна — не бывшему. 7. 316: звал сам — шанс выше.
//  8. «2 части», закон Турции. 9. Работа партнёра в месяц возврата — прогноз = факт. 10. pend27578 — не чужой переезд.
//  11. Решение владелицы 10.12: безработный взрослый у бедных родителей (ru) — долг за быт медленнее, прогноз = факт.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEX0.replace(/<script src="fixes27583(-data)?\.js[^"]*"><\/script>/g, '') : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1200) : '')); };
const note = t => console.log('     ' + t);
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));

async function page(browser, { country = 'es', seed = 27579, age = '18', gender = 'f', inf = process.env.INF || '' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => { let d = 1764000000000; Date.now = () => d++; });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, inf);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: INDEX, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx);
  const pg = await ctx.newPage(); const errors = [], warns = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  pg.on('console', m => { if (m.type() === 'warning') warns.push(m.text()); });
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(([seed, country, age, gender]) => {
    try { localStorage.clear(); } catch (e) {}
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
    if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0; /* 275.89: «привычка сама» 277.1 — вне прогноза (275.44), тесты «прогноз = факт» её выключают */
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; } if (s.director277) s.director277.y = null; };
    window.__month = () => {
      __close(); s.clock.running = false; s.illness = null; __room(); advanceMonth(); s.pending = []; if ($('#modal').open) closeModal();
      if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); }
    };
    window.__grow = (to = 34) => { const d = to - s.age; s.age = to; s.birthYear = s.year - to; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d; ensureRelations(); };
    window.__person = (role, bond = 60, age = s.age, gender) => { const p = person(role, age, gender, s.country); p.city18 = residenceCity(); s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = bond; p.age = age; p.alive = true; if (gender) p.gender = gender; if (p.inner) { p.inner.trust = 60; p.inner.strain = 5; } return p; };
    window.__kid = (age = 0, gender = 'f', P = null) => {
      const k = person('Ребенок', age, gender, s.country); k.city18 = residenceCity(); k.country = s.country; k.birth49 = { method: 'birth', parents: ['player', P?.id].filter(Boolean) };
      k.bio27 = k.bio27 || {}; k.bio27.parents = ['player', P?.id].filter(Boolean);
      if (P) k.parentId = P.id; k.bond = 75; s.people.push(k); enrichPerson(k); k.role = 'Ребенок'; k.age = age; k.inner.trust = 70; return k;
    };
    window.__adult = (o = {}) => {
      __grow(o.age || 34);
      s.job = generateJob(); s.job.salary = Math.round(c().wage * (o.salary ?? 1.5));
      s.cash = c().cost * 6;
      try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {}
      __close();
      s.cash = c().cost * (o.cashK ?? 3);
      s.pending = []; s.clock.running = false; s.illness = null;
      s.workHours = 40; s.hoursJob = s.job.title;
      const co = company18(); co.months = 24; co.performance = 65; co.finance = 70; co.size = 'medium';
      if (s.character43) s.character43.ids = [];
      return s.job;
    };
    window.__labels = () => [...document.querySelectorAll('#modal button')].filter(b => !b.closest('.modal-closebar38')).map(b => ((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim()));
    window.__click = re => { const b = [...document.querySelectorAll('#modal button')].find(b => re.test((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim())); if (!b) return false; b.click(); return true; };
    window.__modal = () => document.querySelector('#modal')?.innerText || '';
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = () => { n++; return R(); }; return () => { Math.random = R; return n; }; };
    window.__calm = rand => () => .1 + .89 * rand();
    window.__money6 = out => { const F = forecast27514(6), mb = monthlyBudget(); const rand = Math.random; Math.random = __calm(rand); const fact = []; try { for (let k = 0; k < 6; k++) { __month(); fact.push(s.cash); } } finally { Math.random = rand; } out.F = F.map(f => Math.round(f.cash)); out.fact = fact.map(Math.round); };
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
  }, [seed, country, age, gender]);
  return { pg, ctx, errors, warns };}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без fixes27583*.js' : 'код: fixes27583*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 0. Подключение ----------
    {
      const order = [...INDEX0.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
      const d = order.indexOf('fixes27583-data.js'), j = order.indexOf('fixes27583.js'), k = order.indexOf('forks306.js');
      check(BASE || d > order.indexOf('fixes27582.js') && j === d + 1 && k > j && require('./order_check').tail(order, j, k) /* 275.89: общая проверка порядка (275.75) */, '0. fixes27583-data.js и fixes27583.js — после fixes27582*.js, перед forks306.js', order.slice(d - 2, k + 1));
      const raw = fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'), off = JSON.parse(raw);
      check(BASE || off.includes('fixes27583.js') && off.includes('fixes27583-data.js') && JSON.stringify(off) === raw.trim(), '0. offline-assets.json: оба файла, одна строка');
      check(BASE || /life-offline-(317\.(4[5-9]|[5-9]\d|1\d\d|[2-9]\d\d)|31[89]|3[2-9]\d)/.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')), '0. имя кэша поднято (life-offline-317.45 или новее)');
      const ta = fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8');
      check(BASE || /LIVE_DATA = \{[^}]*'fixes27583-data\.js'/.test(ta) && /MARKUP_FILES = \{[^}]*'fixes27583-data\.js'/.test(ta), '0. fixes27583-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
      const src = BASE ? '' : fs.readFileSync(path.join(ROOT, 'fixes27583.js'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random/.test(src) && !/\(\?<[!=]/.test(src), '0. новый код случайных чисел игры не тратит, без lookbehind');
      check(BASE || /fixes27583/.test(fs.readFileSync(path.join(ROOT, 'docs/CLAUDE-full.md'), 'utf8')) && /275\.83/.test(fs.readFileSync(path.join(ROOT, 'CHANGES-275.txt'), 'utf8')), '0. CLAUDE.md и CHANGES-275.txt');
      // Тексты (данные 275.78–275.82).
      const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
      check(!/по решению \{W\}/.test(D('fixes27581-data.js')) && !/выходные через одни/.test(D('fixes27581-data.js')), '0. тексты 275.81: «по договорённости», «каждые вторые выходные»');
      check(!/ч\.'/.test(D('fixes27582-data.js')) && !/' ч\.'/.test(D('fixes27582.js')) && !/у Анны/.test(D('fixes27582-data.js')), '0. тексты 275.82: части без «ч.», без «у Анны»');
      check(!/считают семьёй/.test(D('fixes27580-data.js')) && !/Теперь решить/.test(D('fixes27580-data.js')), '0. тексты 275.80: сертификат без обещаний, свадьба без «Теперь решить»');
      check(!/спросим/.test(D('fixes27578-data.js')) && !/Обещание \{N\}/.test(D('fixes27578-data.js')), '0. тексты 275.78: без «спросим», имя не в родительном');
    }

    // ---------- 1. Лишнее происшествие черты: время после ответа идёт ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'de', gender: 'f', seed: 27583 });
      const r = await ev(pg, () => {
        const out = {};
        __adult({ age: 30 });
        const z = incidents56(); z.lastEvent = -99; z.events = z.events.filter(q => q.status !== 'offered');
        s.clock.running = true; s.clock.resumeAfterChoice = false; delete s.clock.stop27563;
        const pool = incidentPool56(); out.pool = pool.length;
        const q = traitsBase2772.createIncident56(pool[0]);
        out.made = !!q; out.running0 = s.clock.running;
        out.stop = (s.clock.stop27563 || []).some(x => x.kind === 'incident56' && x.id === q?.id);
        if (q) { incidentMenu56(q.id); out.labels = __labels(); const b = [...document.querySelectorAll('#modal button')].find(b => !b.disabled && !b.closest('.modal-closebar38')); if (b) b.click(); }
        while ($('#modal').open) closeModal();
        out.status = q ? incidents56().events.find(e => e.id === q.id)?.status : null;
        out.running1 = s.clock.running;
        return out;
      });
      if (r.error) check(false, '1. сценарий', r);
      else {
        check(r.made && r.running0 === false && r.stop, '1. лишнее происшествие черты запомнено в stop27563', r);
        check(r.status !== 'offered' && r.running1 === true, '1. после ответа на происшествие время снова идёт', r);
      }
      check(!errors.length, '1. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    // Пара с двумя общими детьми (5 и 12 лет), живут вместе; «Расстаться».
    const setup = () => {
      __adult({ age: 34 });
      const P = __person('Партнер', 70, 36, 'm'); P.partnerSince = s.year - 8; P.lastVisit = s.year; P.lastBond = P.bond;
      P.married = true; P.cohabit = true; s.housing.occupant = P.id; P.occupation = 'Инженер'; P.privateCash = c().cost * 2;
      try { family54().agreements[P.id] = householdDefault54(P); } catch (e) {}
      const a = __kid(5, 'f', P), b = __kid(12, 'm', P);
      s.energy = 9; render(); s.energy = 9;
      breakup(P.id); __click(/^Расстаться$/); __close();
      while ($('#modal').open) closeModal();
      s.pending = [];
      return { P, a, b };
    };

    // ---------- 2–3. Дети и второй родитель за границей; старый переезд по предложению работы ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'es', gender: 'f', seed: 27584 });
      const r = await ev(pg, (setup) => {
        const out = {};
        const { P, a, b } = eval('(' + setup + ')')();
        // Второй родитель с детьми уехал во Францию, решаем «с вами».
        P.country = 'fr'; P.city18 = 'Париж'; for (const k of [a, b]) { k.country = 'fr'; k.city18 = 'Париж'; }
        finish27581(P.id, 'player', 'deal');
        out.home = [a, b].map(k => [k.country === s.country, k.city18 === residenceCity()]);
        out.local = [childLocal55(a), childLocal55(b)];
        return out;
      }, setup.toString());
      if (r.error) check(false, '2. сценарий', r);
      else check(r.home.every(x => x[0] && x[1]) && r.local.every(Boolean), '2. «живут с вами»: дети второго родителя из-за границы переезжают к вам', r);
      check(!errors.length, '2. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }
    {
      const { pg, ctx, errors } = await page(browser, { country: 'es', gender: 'f', seed: 27585 });
      const r = await ev(pg, (setup) => {
        const out = {};
        const { P, a, b } = eval('(' + setup + ')')();
        finish27581(P.id, P.id, 'deal');
        // Второй родитель переехал за границу — дети с ним.
        P.country = 'fr'; P.city18 = 'Париж';
        month27581();
        out.follow = [a, b].map(k => k.country === 'fr' && k.city18 === 'Париж');
        out.with = [with27581(a)?.id === P.id, with27581(b)?.id === P.id];
        return out;
      }, setup.toString());
      if (r.error) check(false, '3. сценарий', r);
      else {
        check(r.follow.every(Boolean) && r.with.every(Boolean), '3. второй родитель переехал за границу — дети живут с ним', r);
        /* Старый переезд «Предложение работы» (game.js, chapter.js) с 16 не приходит — trajectory16 заменяет его записью
           «Старый маршрут требует документов»; правка на случай, если путь вернётся: ребёнок у второго родителя не едет. */
        const g = fs.readFileSync(path.join(ROOT, 'game.js'), 'utf8'), ch = fs.readFileSync(path.join(ROOT, 'chapter.js'), 'utf8');
        check(/p\.role==='Ребенок'&&p\.age<18&&!\(typeof with27581==='function'&&with27581\(p\)\)/.test(g) && /x\.role==='Ребенок'&&x\.age<18&&!\(typeof with27581==='function'&&with27581\(x\)\)/.test(ch), '3. старый переезд по предложению работы не увозит ребёнка, который живёт со вторым родителем (game.js, chapter.js)');
      }
      check(!errors.length, '2–3. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 4. «Подождать · год» о ребёнке; 5. брак у бывшего после отката; 6. тайна — не бывшему; 7–8 ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'nl', gender: 'f', seed: 27586 });
      const r = await ev(pg, () => {
        const out = {};
        __adult({ age: 32 });
        const P = __person('Партнер', 70, 33, 'm'); P.partnerSince = s.year - 5; P.lastVisit = s.year; P.cohabit = true;
        try { prefsOwn2772(P).kids = 2; } catch (e) {} P.childrenWish = 'yes'; out.why = kidsWhy27547(P);
        const z = initiatives68(); const t = s.clock.ticks;
        (z.wait27580 ??= []).push({ id: P.id, kind: 'children', until: t + 12 });
        P.sceneFlags = P.sceneFlags || {}; P.sceneFlags.childTalk = true; s.pending = []; queueOnce({ type: 'npcChildren', id: P.id });
        out.queued = s.pending.some(q => q.type === 'npcChildren'); out.flag = P.sceneFlags.childTalk; s.pending = [];
        // Через год: общий ребёнок родился после договорённости — ожидание снимается молча.
        const k = __kid(0, 'f', P); k.bio27.born = t + 6;
        s.clock.ticks = t + 13; const n0 = s.log.length;
        waitMonth27580();
        out.waitLeft = (z.wait27580 || []).length;
        out.lost = s.log.slice(0, s.log.length - n0 + 1).some(e => /^Разговор не состоялся/.test(e.title));
        s.clock.ticks = t; z.offers = z.offers.filter(q => q.person !== P.id || q.status !== 'offered');
        // 5. Бывший «в браке» после отката — снимается при открытии (шаг open27569).
        const X = __person('Бывший партнер', 40, 35, 'm'); X.married = true; s.fix27579 = { rep: 1 };
        const step = (typeof open27569 !== 'undefined' ? open27569 : []).find(x => x[0] === 'fixes27583.js');
        if (step) step[1]();
        out.exMarried = X.married; out.exWed = (s.fix27579.wed || []).includes(X.id);
        // 6. Тайна стала известна, а это уже бывший.
        s.familyLife.sideDiscoveries63 = [{ partnerId: X.id, otherId: 'zz', due: s.clock.ticks }];
        const n1 = s.log.length; resolveAffairConsequences63(s.familyLife);
        out.secret = s.log.slice(0, s.log.length - n1 + 1).some(e => e.title === 'Секрет перестал быть секретом');
        // 7. 316: партнёр сам звал замуж — шанс «да» выше.
        const o0 = marryOdds316(P).yes;
        z.offers.push({ id: 'ini-x', person: P.id, kind: 'marry', status: 'declined', created: s.clock.ticks - 6, expires: s.clock.ticks - 2 });
        const o1 = marryOdds316(P); out.iniOdds = o1.yes;
        // Ваше предложение (окно «Предложить брак» и бросок) — с бонусом; его инициатива — без.
        own27583++; let o2; try { o2 = marryOdds316(P); } finally { own27583--; }
        out.odds = [o0, o2.yes]; out.factor = (o2.f || []).some(f => f[0] === 'iniPast');
        marriageDialog(P.id); out.btn = [...document.querySelectorAll('#modal button')].map(b => b.textContent).find(x => /Сделать предложение/.test(x)) || ''; __close();
        out.btnPct = split316(o2).Y;
        // 8. Тексты: части и закон Турции.
        out.law = lawText27582('tr'); out.parts = typeof partsW27582 === 'function' ? [1, 2, 5, 11, 22].map(partsW27582) : [];
        return out;
      });
      if (r.error) check(false, '4. сценарий', r);
      else {
        check(r.why === '' && !r.queued, '4. «Подождать · год» о ребёнке: годовой разговор о детях не приходит (сам по себе он бы пришёл)', r);
        check(BASE || r.flag === false, '4. отброшенный разговор о детях снимает флаг childTalk — после ожидания он сможет прийти', r.flag);
        check(r.waitLeft === 0 && !r.lost, '4. общий ребёнок родился — ожидание снято молча, без «Разговор не состоялся»', r);
        check(r.exMarried === false && r.exWed, '5. бывший «в браке» после отката — брак снят при открытии, развод — первым месяцем', r);
        check(!r.secret, '6. тайна, ставшая известной бывшему, — без записи', r);
        check(r.odds[1] > r.odds[0] && r.factor, '7. партнёр сам звал замуж — шанс «да» выше, слагаемое в «Помогает»', r.odds);
        check(BASE || r.iniOdds === r.odds[0], '7. его собственная инициатива брака бонуса не видит (после ваших отказов он не предлагает охотнее)', [r.iniOdds, r.odds[0]]);
        check(BASE || new RegExp('«да» ' + r.btnPct + '%|' + r.btnPct + '%').test(r.btn), '7. на кнопке «Сделать предложение» — шанс с бонусом (' + r.btnPct + '%)', r.btn);
        check(/всё, что причитается/.test(r.law) && !/всей своей/.test(r.law), '8. Турция: «всё, что причитается ему по закону»', r.law);
        check(r.parts.join() === '1 часть,2 части,5 частей,11 частей,22 части', '8. «2 части», «5 частей»', r.parts);
      }
      check(!errors.length, '4–8. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 9. Работа партнёра в месяц возврата: прогноз = факт ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'de', gender: 'f', seed: 27587 });
      const r = await ev(pg, () => {
        const out = {};
        __adult({ age: 34, salary: .9 });
        const P = __person('Партнер', 75, 35, 'm'); P.partnerSince = s.year - 6; P.lastVisit = s.year; P.cohabit = true; P.privateCash = 0;
        s.housing.occupant = P.id; try { family54().agreements[P.id] = householdDefault54(P); } catch (e) {}
        delete P.bio27;
        P.agency55 = P.agency55 || {}; const job = { title: 'Инженер', incomeRatio: .25, months: 30 }; // мало: доля партнёра упирается в заработок (×0,8 средней — нет)
        P.job27578 = { job, slots: ['agency55'], at: s.clock.ticks + 2, cc: s.country }; P.agency55.job = null; P.occupation = 'Поиск работы после переезда';
        out.cur = currentPartner()?.id === P.id;
        out.dbg = { deal: !!householdDeal54(), share: householdDeal54()?.share, due: sharedBill54(), p1: at27514(1, partner27514), p2: at27514(2, partner27514), p3: at27514(3, partner27514), cohab: P.cohabit, occ: s.housing.occupant === P.id };
        __money6(out);
        out.back = !!P.agency55.job && !P.job27578;
        return out;
      });
      if (r.error) check(false, '9. сценарий', r);
      else {
        const diffs = (r.F || []).map((f, i) => f - r.fact[i]);
        check(r.cur && diffs.length === 6 && diffs.every(d => Math.abs(d) <= 2) && r.back, '9. работа партнёра возвращается в месяц плана: прогноз = факт (разница ' + diffs.join(', ') + ')', { F: r.F, fact: r.fact, back: r.back });
        check(r.dbg && r.dbg.p1 === 0 && r.dbg.p2 > 0 && r.dbg.p2 < r.dbg.due * (1 - r.dbg.share) - 1, '9. в месяц возврата партнёр платит из настоящей зарплаты (мало), а не из ×0,8 средней', r.dbg);
      }
      check(!errors.length, '9. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 10. План «Присоединиться к семье» не цепляет чужой переезд в ту же страну ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'es', gender: 'f', seed: 27588 });
      const r = await ev(pg, () => {
        const out = {};
        __adult({ age: 34 });
        const P = __person('Партнер', 75, 35, 'm'); P.partnerSince = s.year - 6; P.lastVisit = s.year; P.cohabit = true;
        s.housing.occupant = P.id;
        // Вы уже в Испании (переезд из Германии, не к маме): мама — в другом городе Испании, партнёр остался в Берлине.
        const H = __person('Мать', 60, 62, 'f'); H.country = 'es'; H.city18 = cities.es.find(x => x !== residenceCity());
        P.country = 'de'; P.city18 = 'Берлин'; P.cohabit = false; s.housing.occupant = null;
        pend27578 = { pid: P.id, plan: 'go', k: 'go', country: 'es', host: H.id, tick: tick27578(), sid: s.saveId || '' };
        const from = { country: 'de', city: 'Берлин' };
        out.city = residenceCity(); out.hcity = H.city18;
        try { familyAfterMove270(from, null, null); } catch (e) { out.err = String(e); }
        out.pend = pend27578; out.pCountry = P.country;
        return out;
      });
      if (r.error) check(false, '10. сценарий', r);
      else check(r.city !== r.hcity && r.pend === null && r.pCountry === 'de' && !r.err, '10. план «Присоединиться к семье» не цепляет чужой переезд в ту же страну', r);
      check(!errors.length, '10. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }
    // ---------- 11. Решение владелицы 10.12: безработный взрослый у бедных родителей (ru) ----------
    {
      const run = async (floor) => {
        const { pg, ctx, errors } = await page(browser, { country: 'ru', gender: 'm', seed: 27589, age: '18' });
        const r = await ev(pg, (floor) => {
          const out = {};
          if (floor === 0 && typeof cfg27583 === 'object') cfg27583.floorShare = 0;
          __grow(20); s.job = null; s.study = null; if (typeof path16 === 'function') { const x = path16(); x.study = null; }
          out.mode = s.housing.mode; out.deal = !!(typeof parentLiving17 === 'function' && parentLiving17());
          const par = typeof parents17 === 'function' ? parents17() : [];
          for (const p of par) { if (p.finance17) { p.finance17.incomeRatio = .3; p.finance17.expenseRatio = .45; } if (p.bio27) { if (p.bio27.job) p.bio27.job.incomeRatio = .3; else p.bio27.pension = .3; } if (p.agency55?.job) p.agency55.job.incomeRatio = .3; p.privateCash = 0; }
          out.par0 = par.map(p => [p.role, p.finance17?.incomeRatio, p.bio27?.job?.incomeRatio, p.bio27?.pension]);
          const debt = () => s.debts.filter(d => d.type === 'bill32' && d.billKind32 === 'basics').reduce((n, d) => n + d.balance, 0);
          out.L = (lines27514().out || []).map(l => [l.id, Math.round(l.v), l.note]);
          // Прогноз = факт — с запасом на счёте (месяц не уводит счёт в минус, линейный прогноз уводит).
          s.cash = c().cost / 12 * 8;
          __money6(out);
          out.parMin = Math.min(...par.map(p => p.privateCash));
          // Долг: денег у героя нет.
          s.cash = 0; const d0 = debt(); out.dbg = [];
          // Собака мамы (платит мама, бедная): корм — только из её настоящих денег, не из доли семьи за быт.
          const mom = par.find(p => p.role === 'Мать') || par[0];
          const dog = typeof makePet291 === 'function' ? makePet291({ key: 'mom27583', kind: 'dog', owner: mom.id, keeper: mom.id, payer: mom.id }) : null;
          out.petPaid = [];
          const rand = Math.random; Math.random = __calm(rand);
          try { for (let k = 0; k < 6; k++) { __month(); out.dbg.push([s.housing.mode, Math.round(debt() - d0), Math.round(Math.min(...par.map(p => p.privateCash)))]); if (dog) { const L = ensureFamily17().ledger.filter(e => e.key === 'pet-family-care:' + dog.id + ':' + s.clock.ticks); out.petPaid.push(L.reduce((n, e) => n + e.parts.reduce((m, x) => m + x.amount, 0), 0)); } out.parMin = Math.min(out.parMin, ...par.map(p => p.privateCash)); } } finally { Math.random = rand; }
          out.debt = debt() - d0; out.cost = c().cost / 12;
          out.rec = (finance39().receipts || []).filter(q => q.kind === 'parent-support').slice(-3);
          out.bad = __bad();
          return out;
        }, floor);
        await ctx.close();
        return { r, errors };
      };
      const A = await run(null), Z = BASE ? A : await run(0);
      const r = A.r, z = Z.r;
      if (r.error || z.error) check(false, '11. сценарий', { r, z });
      else {
        note('долг «Бытовые счета» за 6 мес.: ' + Math.round(r.debt) + (BASE ? '' : ' (без доли семьи — ' + Math.round(z.debt) + ')') + ', месяц расходов ' + Math.round(r.cost) + ' · ' + JSON.stringify(r.L));
        check(r.mode === 'parents' && r.deal, '11. герой 20 лет без работы живёт у родителей', r);
        check(BASE || r.debt < z.debt * .75, '11. долг за быт растёт заметно медленнее (' + Math.round(r.debt) + ' против ' + Math.round(z.debt) + ')', { r: r.debt, z: z.debt });
        check(r.parMin >= 0, '11. родители не уходят в минус', r.parMin);
        check(BASE || (r.petPaid || []).length === 6 && r.petPaid.every(v => v < .01), '11. корм собаки мамы — не из доли семьи за быт: у бедной мамы на него денег нет (' + (r.petPaid || []).map(Math.round).join(', ') + ')', r.petPaid);
        const diffs = (r.F || []).map((f, i) => f - r.fact[i]);
        check(diffs.length === 6 && diffs.every(d => Math.abs(d) <= 2), '11. прогноз = факт (разница ' + diffs.join(', ') + ')', { F: r.F, fact: r.fact, mb: r.mb });
        check(BASE || r.L.some(l => /берут на себя родители/.test(l[2] || '')), '11. «Финансы»: «ещё N берут на себя родители»', r.L);
        check(!r.bad.length, '11. NaN и бесконечностей нет', r.bad);
      }
      check(!A.errors.length && !Z.errors.length, '11. ошибок страницы нет', [...A.errors, ...Z.errors].slice(0, 3));
    }
  } finally {
    await browser.close();
  }
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
