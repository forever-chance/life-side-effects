// Проверки сборки 415 «Заметное игроку» (fixes415-data.js, fixes415.js и точечные правки 415).
//   node tools/verify415_visible.js     — с индексом цен 294;  INF=off — без индекса;  BASE=1 — без файлов 415: падает.
//   ONLY=0,1… — разделы.
//  0. Подключение. 1. Без window.__fix415On — s побайтово. 2. Переезд семьи: деньги — заранее (3.16). 3. Журнал 306:
//  «Решили взрослые», пустые полосы «Траектории». 4. Годовое охлаждение: не у тех, кто рядом; причина в «Что изменилось».
//  5. Питомец родителя — дома, прогноз его денег. 6. Одна запись в истории работ. 7. Ориентация родителей до 335.
//  8. Тексты без «игровой модели». 9. Трудовая история. 10. Школьные языки при старте с 18. 11. Тайские имена.
//  12. После проверки: смерть родителя и питомцы при переезде, пауза, питомец умершего родителя, лимит, профиль, откат.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const det = require('./det27567.js');
const ORD = require('./order_check');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const NO415 = INDEX0.replace(/<script src="fixes415(-data)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NO415 : INDEX0;
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const on = n => !ONLY || ONLY.has(String(n));
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const ALLFLAGS = [];
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 1500) }));
async function page(browser, { country = 'es', seed = 1717, age = '18', gender = 'f', inf = process.env.INF || '', flags = ALLFLAGS, index = INDEX, news = false, files = {}, vp = { width: 1280, height: 900 } } = {}) {
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1, isMobile: vp.width < 600, hasTouch: vp.width < 600 });
  await ctx.addInitScript(([inf, flags, news]) => { if (inf === 'off') window.__inf294Off = true; for (const f of flags) window[f] = 1; if (news) window.__news333Def = news; }, [inf, flags, news]);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: index, headers: { 'content-type': 'text/html' } });
    if (files[rel] != null) return r.fulfill({ status: 200, body: files[rel], headers: { 'content-type': 'text/javascript' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx, { seed });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  pg.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text().slice(0, 300)); });
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(([seed, country, age, gender]) => {
    window.__born = (cc = country, g = gender, a = age) => {
      try { localStorage.clear(); } catch (e) {}
      s = null; intro();
      const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
      set('country', cc); set('startAge', a); set('gender', g); set('name', '');
      if (window.__detBirth) __detBirth(seed);
      start(); if (window.__detAfter) __detAfter();
      try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
      if ($('#modal').open) closeModal();
      s.pending = []; s.clock.running = false;
    };
    __born();
    for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
    window.__save0 = window.save; window.__flush0 = window.flushSave264; window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0;
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; } if (s.director277) { s.director277.y = null; s.director277.sk = []; } };
    window.__month = (keep) => {
      if (!keep) __close(); s.clock.running = false; __room(); advanceMonth(); if (!keep) s.pending = []; if ($('#modal').open) closeModal();
      if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if (!keep) s.pending = []; if ($('#modal').open) closeModal(); }
    };
    window.__grow = (to = 34) => { const d = to - s.age; s.age = to; s.birthYear = s.year - to; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d; try { ensureRelations(); } catch (e) {} };
    window.__person = (role, bond = 60, age = s.age, gender) => { const p = person(role, age, gender, s.country); p.city18 = residenceCity(); p.country = s.country; s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = bond; p.age = age; p.alive = true; if (gender) p.gender = gender; if (p.inner) { p.inner.trust = 70; p.inner.strain = 5; p.inner.affection = bond; } return p; };
    window.__kid = (age = 0, gender = 'f', P = null) => {
      const k = person('Ребенок', age, gender, s.country); k.city18 = residenceCity(); k.country = s.country; k.birth49 = { method: 'birth', parents: ['player', P?.id].filter(Boolean) };
      k.bio27 = k.bio27 || {}; k.bio27.parents = ['player', P?.id].filter(Boolean);
      if (P) k.parentId = P.id; k.bond = 75; s.people.push(k); enrichPerson(k); k.role = 'Ребенок'; k.age = age; k.inner.trust = 70; return k;
    };
    window.__adult = (o = {}) => {
      __grow(o.age || 34);
      if (o.job === false) s.job = null; else { s.job = generateJob(); s.job.salary = Math.round(c().wage * (o.salary ?? 1.5)); }
      s.cash = c().cost * 6;
      try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {}
      __close();
      s.cash = c().cost * (o.cashK ?? 3);
      s.pending = []; s.clock.running = false; s.illness = null;
      s.workHours = 40; if (s.job) { s.hoursJob = s.job.title; const co = company18(); co.months = 24; co.performance = 65; co.finance = 70; co.size = 'medium'; }
      if (s.character43) s.character43.ids = [];
      const x = path16(); x.study = null;
      const L = x.languages || (x.languages = {}); for (const k of [(country16[s.country] || [])[0], 'en']) if (k) L[k] = Math.max(L[k] || 0, 4);
      return s.job;
    };
    window.__pair = (o = {}) => {
      const P = __person('Партнер', o.bond ?? 70, s.age + 2, o.g || (s.gender === 'f' ? 'm' : 'f')); P.partnerSince = s.year - 8; P.lastVisit = s.year; P.lastBond = P.bond;
      P.married = true; P.cohabit = true; s.housing.occupant = P.id; P.occupation = 'Инженер'; P.privateCash = c().cost * 2;
      try { family54().agreements[P.id] = householdDefault54(P); } catch (e) {}
      return P;
    };
    window.__labels = () => [...document.querySelectorAll('#modal button')].filter(b => !b.closest('.modal-closebar38')).map(b => ((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim()));
    window.__click = re => { const b = [...document.querySelectorAll('#modal button')].find(b => re.test((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim())); if (!b) return false; b.click(); return true; };
    window.__split = P => { s.energy = 9; render(); s.energy = 9; breakup(P.id); __click(/^Расстаться$/); __close(); while ($('#modal').open) closeModal(); s.pending = []; };
    window.__cap = (fn, re) => { const old = show; let got = null; show = function (t, x, o, ...m) { if (!got && (!re || re.test(String(t)))) got = { t, x, o: (o || []).map(z => ({ label: z.label, hint: z.hint || '', disabled: !!z.disabled, why: z.why || '', fn: z.fn })) }; return old.call(this, t, x, o, ...m); }; try { fn(); } finally { show = old; } if ($('#modal').open) closeModal(); return got; };
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 12) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = () => { n++; return R(); }; return () => { Math.random = R; return n; }; };
    window.__calm = rand => () => .1 + .89 * rand();
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
    // Прогноз на n месяцев против факта: остаток на счёте после каждого месяца.
    window.__fc = (n = 6, every) => {
      const F = forecast27514(n), mb = monthlyBudget();
      const rand = Math.random; Math.random = __calm(rand); const fact = [], notes = [];
      try { for (let k = 0; k < n; k++) { if (every) every(k); __month(); fact.push(Math.round(s.cash)); } } finally { Math.random = rand; }
      return { F: F.map(f => Math.round(f.cash)), fact, inc: F.map(f => Math.round(f.inc)), out: F.map(f => Math.round(f.out)), notes: F.map(f => (f.notes || []).join('; ')), mb: { income: Math.round(mb.income), cost: Math.round(mb.cost), debt: Math.round(mb.debt), free: Math.round(mb.free) } };
    };
    window.__home = (price) => { const p = { id: 'home341-' + s.clock.ticks + '-' + Math.random().toString(36).slice(2, 5), country: s.country, city: residenceCity(), area: 'suburb', kind: 'flat', price: price ?? c().cost * 8, rented: false }; s.properties.push(p); return p; };
    window.__rec = t => s.log.find(e => e.title === t || (t instanceof RegExp && t.test(e.title)));
    window.__start343 = (pid, h = 20, price = 'mid', plat = false) => { const d = draftFor343(pid); d.h = h; d.price = price; d.plat = plat; return start343(pid); };
  }, [seed, country, age, gender]);
  return { pg, ctx, errors };
}

const FL = ['__fix415On'];

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без fixes415*.js' : 'код: fixes415*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  const done = async (ctx, errors, n) => { const e = errors.filter(x => !/Failed to load resource/.test(x)); check(!e.length, n + '. без ошибок страницы', e.slice(0, 3)); await ctx.close(); };
  try {
    // ---------- 0. Подключение ----------
    if (on(0)) {
      const order = [...INDEX0.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
      const i = order.indexOf('fixes415.js'), f90 = order.indexOf('fixes27590-data.js');
      check(!BASE && order.indexOf('fixes415-data.js') === i - 1 && i > order.indexOf('fixes408.js') && i < f90, '0. fixes415-data.js и fixes415.js — после fixes408.js, перед fixes27590*.js');
      check(!BASE && ORD.tail(order, i, f90), '0. порядок файлов (order_check)');
      const oa = JSON.parse(D('offline-assets.json'));
      check(oa.includes('fixes415.js') && oa.includes('fixes415-data.js') && JSON.stringify(oa) === JSON.stringify([...oa].sort()) && !/\n$/.test(D('offline-assets.json')), '0. offline-assets.json: оба файла, по алфавиту, без перевода строки');
      check(require('./lib/ver454').cache(D('offline-worker.js'), 249), '0. кэш поднят');
      for (const f of ['forks306.js', 'oil39314.js', 'rights31.js', 'safeguards68.js', 'game.js']) check(new RegExp(f.replace('.', '\\.') + '\\?v=(4(1[5-9]|[2-9]\\d)|[5-9]\\d\\d)').test(INDEX0), '0. ?v=415 и новее у ' + f); /* 420: rights31.js поднят до 420; 518: oil39314.js — 518 */
      check(/'fixes415-data\.js'/.test(D('tools/text_audit.py')), '0. LIVE_DATA text_audit');
      check(/tools\/verify415_visible\.js/.test(D('docs/handoff/release-suite.sh')), '0. release-suite');
      check(/fixes415: 415/.test(D('tools/order_check.js')), '0. LATE.fixes415 = 415');
      const code = D('fixes415.js');
      check(!/Math\.random/.test(code) && !/\(\?<[=!]/.test(code) && !/^(let|var) /m.test(code), '0. fixes415.js: без Math.random, lookbehind и верхних let/var');
    }

    // ---------- 1. Без флага — s побайтово ----------
    if (on(1)) {
      for (const [cc, age, n] of [['ru', '0', 30], ['de', '18', 30]]) {
        const snaps = [];
        for (const idx of [INDEX, NO415]) {
          const { pg, ctx, errors } = await page(browser, { country: cc, age, index: idx, flags: [] });
          const r = await ev(pg, (n) => { for (let i = 0; i < n; i++) __month(); return SNAP(); }, n);
          snaps.push(r); await ctx.close();
        }
        check(!BASE && typeof snaps[0] === 'string' && snaps[0] === snaps[1], '1. без __fix415On: ' + cc + ' с ' + age + ' лет, ' + n + ' мес. — s побайтово как без файлов 415', typeof snaps[0] === 'string' ? '' : snaps[0]);
      }
    }

    // ---------- 2. Переезд семьи: деньги — заранее ----------
    if (on(2)) {
      for (const sc of ['poor', 'rich']) {
        const { pg, ctx, errors } = await page(browser, { country: 'es', gender: 'm', age: '0', seed: 41501, flags: FL });
        const r = await ev(pg, (sc) => {
          const out = {};
          __grow(12); try { ensureHome(); } catch (e) {}
          const P = s.people.find(p => p.alive && p.role === 'Мать') || s.people.find(p => p.alive && p.role === 'Отец');
          const cost = countries[P.country].cost * .25;
          for (const p of s.people) if (['Мать', 'Отец'].includes(p.role)) { p.privateCash = sc === 'poor' ? cost * .6 : cost * 3; p.age = Math.min(p.age, 50); }
          const G = __person('Бабушка', 80, 66, 'f'); G.inner.trust = 90;
          const n0 = s.log.length;
          beginFamilyMove(P, 'de');
          const m = s.family17?.familyMove;
          out.planned = !!m; out.asked = s.pending.some(q => q.type === 'move2781');
          out.logs = s.log.slice(0, s.log.length - n0).map(e => e.title);
          if (!m) return out;
          out.hold = !!s.fix415?.mv; out.cashAfter = s.people.filter(p => ['Мать', 'Отец'].includes(p.role)).reduce((n, p) => n + p.privateCash, 0);
          // Родители за время оформления тратят всё, что у них есть, — отложенное уже не тронуть.
          for (const p of s.people) if (['Мать', 'Отец'].includes(p.role)) p.privateCash = 0;
          s.pending = s.pending.filter(q => q.type !== 'move2781');
          const t = s.clock.tasks.find(x => x.kind === 'familyMove17' && x.moveId === m.id);
          m.roll = 0;
          const n1 = s.log.length;
          completeFamilyMove17(t);
          out.after = s.log.slice(0, s.log.length - n1).map(e => e.title);
          out.cc = s.country; out.held = !!s.fix415?.mv;
          return out;
        }, sc);
        if (r.error) check(false, '2. сценарий ' + sc, r.error);
        else if (sc === 'poor') check(!r.planned && !r.asked && !r.logs.includes('Семейный переезд отложен') && !r.logs.includes('Родители готовят переезд'), '2. денег не хватает с запасом — переезд не задуман, ребёнка не спрашивают, записи нет', r);
        else {
          check(r.planned && r.hold && r.cashAfter > 0, '2. денег хватает — переезд задуман, цена отложена, у родителей остаётся запас', r);
          check(!r.after.includes('Семья отложила переезд') && r.cc === 'de' && !r.held, '2. к отъезду родители всё потратили — отложенного хватает: переезд состоялся', r);
        }
        await done(ctx, errors, '2' + sc);
      }
    }

    // ---------- 3. Журнал 306 и «Траектория» ----------
    if (on(3)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', age: '0', seed: 41503, flags: FL });
      const r = await ev(pg, () => {
        const out = {};
        __grow(12); try { ensureHome(); } catch (e) {}
        const a = put306('pet', { k: 'pet|t415', by: 'player', pick: { kind: 'cat', name: 'Мурка' } });
        // как в жизни: новый питомец дома после нажатия — сравнение снимков журнала (diff306 → pet306 с by 'player')
        const F = ensure306(); F.snap = snap306();
        const pet = { ...shelterRoll38('dog'), id: 'pet-t415c', name: 'Рекс', kind: 'dog', months: 12, alive: true, bond: 40, trait: 'спокойный', notes: [] };
        s.pets.push(pet); check306('player');
        out.byClick = (F.list.find(x => x.k === 'pet|pet-t415c') || {}).by;
        out.byKid = a?.by;
        __grow(30); s.housing.mode = 'rent';
        const b = put306('pet', { k: 'pet|t415b', pick: { kind: 'dog', name: 'Рекс' } });
        out.byAdult = b?.by;
        out.study = put306('study', { k: 'study|t415' })?.by;
        // «Траектория» в 18 лет: без работы и пары — полос «Работа» и «Люди» нет.
        __grow(18); s.job = null;
        for (const p of s.people) if (p.role === 'Партнер') p.role = 'Друг';
        const h = trajectoryView16();
        const d = document.createElement('div'); d.innerHTML = h;
        out.lanes = [...d.querySelectorAll('.tl14 .ln14 > b')].map(x => x.textContent).filter(Boolean);
        out.oil = document.documentElement.classList.contains('oil393');
        return out;
      });
      if (r.error) check(false, '3. сценарий', r.error);
      else {
        check(r.byKid === 'parents', '3. развилка «питомец» до 18 у родителей — «parents» (решали взрослые)', r);
        check(r.byClick === 'parents', '3. питомец дома после нажатия (сравнение снимков 306) — тоже «parents»', r);
        check(r.byAdult === 'player', '3. взрослый — «player», как было', r);
        check(!r.oil || (!r.lanes.includes('Работа') && !r.lanes.includes('Люди') && r.lanes.includes('Где жили')), '3. «Траектория»: пустых полос «Работа» и «Люди» нет', r);
      }
      check(/byParents:'Решили взрослые\.'/.test(D('oil39314.js')), '3. подпись «Решили взрослые.» в oil39314.js');
      await done(ctx, errors, '3');
    }

    // ---------- 4. Годовое охлаждение ----------
    if (on(4)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', age: '18', seed: 41504, flags: [...FL, '__chg351On'] });
      const r = await ev(pg, () => {
        const out = {};
        __adult({ age: 30 });
        const near = __person('Друг', 60), far = __person('Знакомый', 60), away = __person('Друг', 60);
        away.country = 'de';
        const fresh = () => { near.social17 = { meetings: 3, circles: [], last: s.clock.ticks }; far.social17 = { meetings: 1, circles: [], last: s.clock.ticks - 40 }; away.social17 = { meetings: 1, circles: [], last: s.clock.ticks - 40 }; };
        fresh();
        for (const p of [near, far, away]) { enrichPerson(p); p.lastBond = p.bond; }
        let age0 = s.age, guard = 0, b0 = null;
        while (s.age === age0 && guard++ < 14) { fresh(); b0 = { near: near.bond, far: far.bond, away: away.bond }; __month(); }
        out.d = { near: near.bond - b0.near, far: far.bond - b0.far, away: away.bond - b0.away };
        const z = s.chg351;
        out.rows = (z?.ppl || []).map(x => ({ id: x.id === far.id ? 'far' : x.id === near.id ? 'near' : x.id === away.id ? 'away' : '?', why: x.why, d: x.d }));
        return out;
      });
      if (r.error) check(false, '4. сценарий', r.error);
      else {
        check(r.d.near > -1, '4. виделись в этом году — в месяц дня рождения близость не охлаждается', r);
        check(r.d.far <= -1 && r.d.away <= -1, '4. давно не виделись — охлаждение, как было', r);
        const fr = r.rows.find(x => x.id === 'far');
        check(fr && fr.why === 'Год без встреч' && fr.d[0] < 0, '4. «Что изменилось»: у строки охлаждения причина «Год без встреч»', r.rows);
        check(!r.rows.find(x => x.id === 'near'), '4. у того, с кем виделись, строки охлаждения нет', r.rows);
      }
      const u = await ev(pg, () => {
        const P = __person('Друг', 60); P.country = 'de'; P.social17 = { meetings: 1, circles: [], last: s.clock.ticks - 40 };
        const keep = trk351; trk351 = { mf: 0, cashMF: 0, src: { cash: {}, mood: {}, health: {}, fat: {} }, rel: {} };
        try { timeBase.nextYear(s.year + 1); return Object.keys(trk351.rel[P.id] || {}); } finally { trk351 = keep; }
      });
      check(Array.isArray(u) && u.includes('Живёте в разных странах'), '4. в другой стране — причина «Живёте в разных странах»', u);
      await done(ctx, errors, '4');
    }

    // ---------- 5. Питомец родителя — дома ----------
    if (on(5)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', age: '0', seed: 41505, flags: FL });
      const r = await ev(pg, () => {
        const out = {};
        __grow(10); try { ensureHome(); } catch (e) {}
        s.pets = [];
        const P = s.people.find(p => p.alive && p.role === 'Мать') || s.people.find(p => p.alive && p.role === 'Отец');
        P.age = 40; P.privateCash = c().cost * 5;
        s.fix415 = s.fix415 || { v: 415 }; s.fix415.ph = 1; // не первый месяц с 415
        const cash0 = P.privateCash, t = s.clock.ticks + 1;
        const pre0 = preMonth301(P, cash0, t);
        const pet = chooseNPCPet58(P);
        out.chose = !!pet;
        if (!pet) return out;
        __month();
        const q = s.pets.find(x => x.id === pet.id);
        out.home = !!q && petAtHome183(q);
        out.keeper = q?.household183?.keeper === P.id && q?.household183?.payer === P.id;
        out.rec = (s.estates58.pets.find(x => x.pet.id === pet.id) || {}).status;
        out.log = s.log.slice(0, 6).map(e => e.title).find(t => /^Дома новый питомец/.test(t)) || '';
        out.twice = s.pets.filter(x => x.id === pet.id).length;
        // Прогноз денег родителя видит уход за питомцем; сам месяц списывает уход у родителя.
        const t2 = s.clock.ticks + 1;
        const due = petMonthly98(q.kind, q.household183.country, q.household183.city);
        out.pre = [preMonth301(P, cash0, t2), cash0 - due];
        const c0 = P.privateCash; __month(); out.paid = c0 - P.privateCash;
        return out;
      });
      if (r.error) check(false, '5. сценарий', r.error);
      else if (!r.chose) check(false, '5. родитель не взял питомца (chooseNPCPet58)', r);
      else {
        check(r.home && r.keeper && r.rec === 'withPlayer291' && r.twice === 1, '5. питомец, которого взяла мама, живёт дома: keeper и payer — она, запись estates58 — withPlayer291', r);
        check(/^Дома новый питомец · /.test(r.log), '5. запись «Дома новый питомец · Кличка»', r);
        check(Math.abs(r.pre[0] - r.pre[1]) < 1, '5. прогноз денег родителя (preMonth301) вычитает уход за питомцем', r);
      }
      await done(ctx, errors, '5');
    }

    // ---------- 6. Одна запись в истории работ ----------
    if (on(6)) {
      const { pg, ctx, errors } = await page(browser, { country: 'de', age: '18', seed: 41506, flags: FL });
      const r = await ev(pg, () => {
        const out = {};
        __adult({ age: 30 });
        // Конец работы внутри месяца (обёртки до career18 — как болезнь 284): прежняя career18 дописывала «employment-ended».
        const j = s.job, E = path16().experience.employment, n0 = E.length;
        const base = typeof careerBase18 === 'object' ? careerBase18.autonomousMonth : null;
        if (!base) return { error: 'нет careerBase18' };
        careerBase18.autonomousMonth = function (...a) { const r = base.apply(this, a); if (s.job) { E.push({ title: s.job.title, profession: s.job.professionId, end: s.clock.ticks, type: 'redundancy', reason: 'illness284' }); s.job = null; } return r; };
        try { __month(); } finally { careerBase18.autonomousMonth = base; }
        const add = E.slice(n0);
        out.n = add.length; out.add = add.map(e => ({ r: e.reason, ty: e.type, emp: !!e.employerId, ch: !!e.companyHistory }));
        return out;
      });
      if (r.error) check(false, '6. сценарий', r.error);
      else check(r.n === 1 && r.add[0].r === 'illness284' && !r.add[0].emp && r.add[0].ch, '6. конец работы внутри месяца — одна запись, без второй «employment-ended»; employerId не переносится (ключ удара 334 прежний)', r);
      await done(ctx, errors, '6');
    }

    // ---------- 7. Ориентация родителей, заведённых до 335 ----------
    if (on(7)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', age: '0', seed: 41507, flags: FL });
      const r = await ev(pg, () => {
        const out = { seen: [] };
        if (typeof B415 !== 'object') return { error: 'нет B415' };
        const P = s.people.find(p => p.alive && p.role === 'Мать') || s.people.find(p => p.alive && p.role === 'Отец');
        const keep = B415.adultSocial55;
        B415.adultSocial55 = function (p) { out.seen.push(p.orientation); };
        let swapped = 0, kept = 0;
        try {
          const id0 = P.id;
          for (let i = 0; i < 200; i++) { P.id = 'or415-' + i; P.orientation = 'gay'; delete P.or335; out.seen = []; adultSocial55(P); if (out.seen[0] === 'hetero') swapped++; else kept++; }
          P.id = id0; P.orientation = 'gay'; adultSocial55(P); out.after = P.orientation;
          P.or335 = 1; out.seen = []; adultSocial55(P); out.or335 = out.seen[0]; delete P.or335;
          const F = __person('Друг', 50); F.orientation = 'gay'; out.seen = []; adultSocial55(F); out.friend = out.seen[0];
        } finally { B415.adultSocial55 = keep; }
        out.swapped = swapped; out.kept = kept;
        return out;
      });
      if (r.error) check(false, '7. сценарий', r.error);
      else {
        check(r.swapped > 170 && r.kept > 3, '7. новая пара родителя с прежней «гей»: другого пола в ~93% (доли 335), своего — изредка', r);
        check(r.after === 'gay' && r.or335 === 'gay' && r.friend === 'gay', '7. записанная ориентация не меняется; новорождённые 335 и не родители — как было', r);
      }
      await done(ctx, errors, '7');
    }

    // ---------- 8. Тексты без «игровой модели» ----------
    if (on(8)) {
      for (const f of ['rights31.js', 'safeguards68.js']) check(!/игров\w*|моделир\w*|в этой модели/.test(D(f)), '8. ' + f + ': без «игровой …» и «модели»');
      const { pg, ctx, errors } = await page(browser, { country: 'ru', age: '18', seed: 41508, flags: FL });
      const r = await ev(pg, () => { const g = __cap(() => about(), /./); return g ? g.x + (typeof launch414T !== 'undefined' ? ' [414]' : '') : ''; });
      check(typeof r === 'string' && r && !/игров|коэффициент|25 стран/.test(r) && (/из \d+ стран/.test(r) || /\[414\]$/.test(r)), '8. «Об игре»: без «игровых условий» и «коэффициентов», число стран — из реестра', r);
      await done(ctx, errors, '8');
    }

    // ---------- 9. Трудовая история ----------
    if (on(9)) {
      const { pg, ctx, errors } = await page(browser, { country: 'de', age: '18', seed: 41509, flags: FL });
      const r = await ev(pg, () => {
        const out = {};
        out.none = (bioRows().find(x => x[0] === 'work') || [])[2];
        __adult({ age: 30 });
        const title = s.job.title;
        s.job.contract45 = { type: 'fixed', until: s.clock.ticks + 1, started: s.clock.ticks - 30, d305: 1 };
        __month(); __month();
        out.job = !!s.job; out.title = title;
        const row = bioRows().find(x => x[0] === 'work'); out.row = row;
        const g = __cap(() => bioDetail('work'), /Трудовая история/); out.win = g ? g.x : '';
        const h = workOverview58(); out.card = /history415/.test(h) && /Трудовая история/.test(h);
        return out;
      });
      if (r.error) check(false, '9. сценарий', r.error);
      else {
        check(r.none === 'Пока не работали', '9. профиль до первой работы — «Пока не работали»', r);
        check(!r.job && r.row && r.row[2] === 'Сейчас без работы' && !/сохранении/.test(r.row[3]), '9. после конца договора — «Сейчас без работы», без «в сохранении отсутствует»', r.row);
        check(r.win.includes(r.title.split(' · ')[0]) && /срочный договор/.test(r.win), '9. окно «Трудовая история»: место, годы, как закончилось', r.win);
        check(r.card, '9. «Моя работа»: карточка «Трудовая история» с кнопкой', r);
      }
      await done(ctx, errors, '9');
    }

    // ---------- 10. Школьные языки при старте с 18 ----------
    if (on(10)) {
      const lv = {};
      for (const bg of ['low', 'high']) {
        const vals = [];
        for (const seed of [41510, 41511, 41512, 41513]) {
          const { pg, ctx, errors } = await page(browser, { country: 'ru', age: '18', seed, flags: FL });
          const r = await ev(pg, (bg) => {
            // заново: тот же старт, другой достаток
            const z = s.schoolLanguages73; if (z) z.initialized = false;
            const L = path16().languages; for (const k of Object.keys(L)) if (!path16().native.includes(k)) delete L[k];
            s.background = bg; initSchoolLanguages73();
            return Object.entries(path16().languages).filter(([k]) => !path16().native.includes(k)).reduce((n, [, v]) => n + v, 0);
          }, bg);
          vals.push(typeof r === 'number' ? r : NaN); await ctx.close();
        }
        lv[bg] = vals;
      }
      const avg = a => a.reduce((n, x) => n + x, 0) / a.length;
      check(avg(lv.high) > avg(lv.low) + .3, '10. старт с 18: у семьи с высоким достатком школьные языки выше, чем у семьи с низким', lv);
    }

    // ---------- 11. Тайские имена ----------
    if (on(11)) {
      const { pg, ctx, errors } = await page(browser, { country: 'th', age: '18', seed: 41514, flags: FL });
      const r = await ev(pg, () => {
        const rm = new Set([].concat(...Object.values(names271Data.countries.th.remove || {})));
        const got = { bad: [], lat: [], n: 0 };
        for (let i = 0; i < 1500; i++) {
          const full = name('th', i % 2 ? 'f' : 'm'); got.n++;
          for (const w of String(full).split(' ')) { if (rm.has(w)) got.bad.push(w); if (/[A-Za-z]/.test(w)) got.lat.push(w); }
        }
        got.hero = [s.name, s.surname];
        got.heroBad = [s.name, s.surname].filter(w => rm.has(w));
        return got;
      });
      if (r.error) check(false, '11. сценарий', r.error);
      else check(!r.bad.length && !r.lat.length && !r.heroBad.length, '11. тайские имена: ни английских написаний из списка remove, ни латиницы', { bad: [...new Set(r.bad)], lat: r.lat.slice(0, 5), hero: r.hero });
      await done(ctx, errors, '11');
    }
    // ---------- 12. После проверки ----------
    if (on(12)) {
      // а) Деньги переезда: смерть родителя, питомцы, пауза.
      for (const sc of ['dead', 'petsPoor', 'petsRich', 'paused']) {
        const { pg, ctx, errors } = await page(browser, { country: 'es', gender: 'm', age: '0', seed: 41501, flags: FL });
        const r = await ev(pg, (sc) => {
          const o = { sc };
          __grow(12); try { ensureHome(); } catch (e) {}
          const par = s.people.filter(p => p.alive && ['Мать', 'Отец'].includes(p.role));
          if (par.length < 2) return { error: 'нет двух родителей' };
          const P = par[0], Q = par[1], cost = countries[P.country].cost * .25;
          for (const p of par) { p.privateCash = cost * 3; p.age = Math.min(p.age, 50); p.country = 'es'; }
          if (sc === 'petsPoor' || sc === 'petsRich') {
            if (sc === 'petsPoor') { P.privateCash = cost * .05; Q.privateCash = cost * 6; } else { P.privateCash = cost * 6; Q.privateCash = cost * .05; }
            const pet = { ...shelterRoll38('dog'), id: 'pet-t415p', name: 'Рекс', kind: 'dog', months: 24, alive: true, bond: 40, trait: 'спокойный', notes: [] };
            pet.household183 = { owner: Q.id, keeper: Q.id, payer: Q.id, country: 'es', city: residenceCity() };
            s.pets.push(pet);
          }
          o.before = par.map(p => p.privateCash);
          beginFamilyMove(P, 'de');
          const m = s.family17?.familyMove; o.planned = !!m;
          if (!m) return o;
          o.held = (s.fix415?.mv?.h || []).map(e => ({ who: e.id === P.id ? 'P' : 'Q', v: e.v }));
          s.pending = s.pending.filter(q => q.type !== 'move2781');
          const t = s.clock.tasks.find(x => x.kind === 'familyMove17' && x.moveId === m.id);
          m.roll = 0;
          if (sc === 'dead') {
            const heldP = (s.fix415.mv.h.find(e => e.id === P.id) || {}).v || 0, cashP = P.privateCash;
            P.alive = false; P.died54 = { tick: s.clock.ticks, cause: 'тест' };
            estateObserve58();
            const q = s.estates58.cases.find(c => c.person === P.id);
            o.opening = q ? q.openingCash : null; o.want = cashP + heldP;
            completeFamilyMove17(t);
            o.deadCash = P.privateCash; o.mv = !!s.fix415?.mv;
          } else if (sc === 'paused') {
            t.state = 'paused'; __month(); o.mv = !!s.fix415?.mv; o.back = par.reduce((n, p) => n + p.privateCash, 0);
          } else {
            const n1 = s.log.length; completeFamilyMove17(t);
            o.after = s.log.slice(0, s.log.length - n1).map(e => e.title); o.cc = s.country;
          }
          return o;
        }, sc);
        if (r.error) check(false, '12. сценарий ' + sc, r.error);
        else if (sc === 'dead') check(r.planned && Math.abs(r.opening - r.want) < 1 && r.deadCash === 0 && !r.mv, '12. умер родитель при отложенном переезде — отложенное в его наследстве (openingCash), не в кошельке умершего', r);
        else if (sc === 'petsPoor') check(!r.planned, '12. перевозку питомцев спишут с того, кто затеял переезд, а у него нет денег — переезд не задуман (раньше: «Семья отложила переезд»)', r);
        else if (sc === 'petsRich') check(r.planned && r.held.some(e => e.who === 'P') && !r.after.includes('Семья отложила переезд') && r.cc === 'de', '12. у того, кто затеял, деньги на питомцев есть — отложено с него, переезд состоялся', r);
        else check(r.planned && !r.mv, '12. дело переезда на паузе — отложенное вернулось родителям', r);
        await done(ctx, errors, '12' + sc);
      }
      // б) Питомец родителя: родитель умер — питомец наследникам; лимит двух; первый месяц — без записи; профиль; журнал 16 лет; брат дома.
      {
        const { pg, ctx, errors } = await page(browser, { country: 'ru', age: '0', seed: 41505, flags: FL });
        const r = await ev(pg, () => {
          const out = {};
          __grow(10); try { ensureHome(); } catch (e) {}
          s.pets = [];
          const P = s.people.find(p => p.alive && p.role === 'Мать') || s.people.find(p => p.alive && p.role === 'Отец');
          P.age = 40; P.privateCash = c().cost * 5;
          s.fix415 = s.fix415 || { v: 415 }; s.fix415.ph = 1;
          const pet = chooseNPCPet58(P); out.chose = !!pet; if (!pet) return out;
          __month();
          out.home = s.pets.some(x => x.id === pet.id);
          // лимит: два питомца у родителя — с перенесённым домой
          P.privateCash = c().cost * 5;
          const pet2 = chooseNPCPet58(P); if (pet2) __month();
          P.privateCash = c().cost * 5;
          out.third = !!chooseNPCPet58(P);
          // смерть родителя
          P.alive = false; P.died54 = { tick: s.clock.ticks, cause: 'тест' };
          estateObserve58();
          const rec = s.estates58.pets.find(x => x.pet.id === pet.id);
          out.rec = rec?.status; out.inPets = s.pets.some(x => x.id === pet.id);
          out.offer = s.estates58.petOffers.some(o => o.record === rec?.id);
          return out;
        });
        if (r.error) check(false, '12. питомец родителя', r.error);
        else {
          check(r.chose && r.home, '12. питомец родителя дома (подготовка)', r);
          check(!r.third, '12. лимит двух питомцев у родителя считает и тех, что живут у вас дома', r);
          check(r.rec === 'waiting' && !r.inPets && r.offer, '12. родитель умер — питомец снова «его»: дело о наследстве предлагает его наследникам', r);
        }
        await done(ctx, errors, '12pet');
      }
      {
        const { pg, ctx, errors } = await page(browser, { country: 'ru', age: '0', seed: 41515, flags: FL });
        const r = await ev(pg, () => {
          const out = {};
          __grow(10); try { ensureHome(); } catch (e) {}
          s.pets = []; delete s.fix415;
          const P = s.people.find(p => p.alive && p.role === 'Мать') || s.people.find(p => p.alive && p.role === 'Отец');
          P.age = 40; P.privateCash = c().cost * 5;
          const pet = chooseNPCPet58(P); out.chose = !!pet; if (!pet) return out;
          const n0 = s.log.length; __month();
          out.home = s.pets.some(x => x.id === pet.id);
          out.logged = s.log.slice(0, s.log.length - n0).some(e => /^Дома новый питомец/.test(e.title));
          // журнал 306: в 16 лет переезд — свой, питомец — родителей
          __grow(16);
          out.move = put306('moveCity', { k: 'mc|t415', by: 'player' })?.by;
          out.pet = put306('pet', { k: 'pet|t415x', by: 'player' })?.by;
          // брат до 18 дома — не остывает
          const B = __person('Брат', 70, 12, 'm'); B.country = s.country; B.city18 = residenceCity(); B.social17 = { meetings: 0, circles: [], last: s.clock.ticks - 40 };
          out.warmBro = warm415(B);
          return out;
        });
        if (r.error) check(false, '12. старое сохранение', r.error);
        else {
          check(r.chose && r.home && !r.logged, '12. первый месяц с 415 (старое сохранение) — питомец дома без записи «Дома новый питомец»', r);
          check(r.move === 'player' && r.pet === 'parents', '12. журнал 306 в 16 лет: переезд — «Решили вы», питомец — «Решили взрослые»', r);
          check(r.warmBro, '12. брат до 18, пока вы у родителей, не остывает', r);
        }
        await done(ctx, errors, '12old');
      }
      {
        const { pg, ctx, errors } = await page(browser, { country: 'de', age: '18', seed: 41509, flags: FL });
        const r = await ev(pg, () => {
          __adult({ age: 70 }); s.job = null;
          s.pension283 = s.pension283 || { v: 1 }; s.pension283.ret = s.pension283.ret || { tick: s.clock.ticks, amount: 1000 };
          return (bioRows().find(x => x[0] === 'work') || [])[2];
        });
        check(r === 'На пенсии', '12. профиль: пенсионер без работы — «На пенсии», а не «Сейчас без работы»', r);
        await done(ctx, errors, '12ret');
      }
      // в) Прокладка отката (fixes27590-q.js): прежняя сборка без 415 возвращает отложенное родителям.
      {
        const vm = require('vm');
        const src = D('fixes27590-q.js'), i = src.indexOf('// 415: деньги переезда');
        const P = { id: 'p1', alive: true, country: 'de', privateCash: 10 }, Q = { id: 'p2', alive: false, country: 'es', privateCash: 0 };
        const box = { s: { people: [P, Q], estates58: { cases: [{ person: 'p2' }] }, fix415: { mv: { h: [{ id: 'p1', v: 100, cc: 'es' }, { id: 'p2', v: 50, cc: 'es' }] } } }, fxRate86: (a, b) => a === b ? 1 : 2 };
        box.window = box;
        let ok = i > 0;
        try { vm.runInNewContext(src.slice(i), box); } catch (e) { ok = false; }
        check(ok && P.privateCash === 10 + 300 && !box.s.fix415.mv, '12. откат без 415: отложенное — в кошельки по курсу (умершему с открытым делом — живому)', P);
      }
    }
  } catch (e) { check(false, 'исключение', String(e && e.stack || e)); }
  await browser.close();
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
