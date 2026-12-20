// Проверки сборки 333 «Новости страны» (news333-data.js, news333.js, news333-win.js).
//   node tools/verify333_news.js            — с индексом цен 294
//   INF=off node tools/verify333_news.js    — без индекса
//   BASE=1 — index.html без news333*.js: проверки нового поведения падают (так было до 333).
//   DOCS=1 — ещё и пишет docs/plans/news/texts-333.md (тексты для владелицы — из data).
// Игра раздаётся с диска, сервер не нужен; детерминизм — det27567 с зерном.
//  0. Подключение (порядок, офлайн-список, кэш, director, text_audit), без Math.random и lookbehind, документы.
//  1. Таблицы: 25 стран, уверенность, тексты всех видов; прошлое — шаги таблиц законов и список.
//  2. Мир по зерну: тот же у одинакового героя, другой — у другого; без Math.random; 1–2 на десятилетие, тяжёлые не подряд.
//  3. «Как в жизни»: новостей по зерну нет, законы после 2026 стоят; переключение не трогает случившееся.
//  4. Механика каждого вида: прежние функции законов видят шаг; город; шоки 294; нормы и тяга поколения.
//  5. Записи: новость своей страны — одна запись, чужого города — нет, ребёнку — нет; окно «Новости страны» не пишет.
//  6. Призыв: повестка через шлюз и пункт, служба (работа — отпуск 302, учёба — пауза, неделя, довольствие), отсрочка,
//     плата (Турция), уехать, суббота (Мексика), не призвали; прогноз = факт.
//  7. Китай: развилка при переезде.
//  8. Старое сохранение: будущее — с года после открытия, двойное гражданство Германии не меняется задним числом.
//  9. Продолжение 274; месяцы без NaN и ошибок; отрисовка не пишет.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEX0.replace(/<script src="news333(-data|-win)?\.js[^"]*"><\/script>/g, '') : INDEX0;
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const note = t => console.log('     ' + t);
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));

async function page(browser, { country = 'kr', seed = 333, gender = 'm', age = '17', name = '', mode = 'rand' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(([inf, mode]) => { if (inf === 'off') window.__inf294Off = true; if (mode) window.__news333Def = mode; }, [process.env.INF || '', mode]);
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
  await pg.evaluate(([country, gender, age, name]) => {
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', age); set('gender', gender); set('name', name); set('familyOrigin17', 'local'); set('familyHousehold131', 'two');
  }, [country, gender, age, name]);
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
    window.__close = () => { let g = 0; while ($('#modal').open && g++ < 5) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; } if (s.director277) { s.director277.y = null; s.director277.sk = []; s.director277.last = {}; s.director277.rep = {}; } };
    window.__month = (keep) => { if (!keep) __close(); s.clock.running = false; __room(); advanceMonth(); if (!keep) { s.pending = []; if ($('#modal').open) closeModal(); } if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if (!keep) { s.pending = []; if ($('#modal').open) closeModal(); } } };
    window.__cap = (fn, re) => { const old = show; let got = null; show = function (t, x, o, ...m) { if (!got && (!re || re.test(String(t)))) got = { t, x, o: (o || []).map(z => ({ label: z.label, hint: z.hint || '', disabled: !!z.disabled, why: z.why || '', fn: z.fn })) }; return old.call(this, t, x, o, ...m); }; try { fn(); } catch (e) { got = { error: String(e.message || e) }; } finally { show = old; } if ($('#modal').open) closeModal(); return got; };
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = function () { n++; return R(); }; return () => { Math.random = R; return n; }; };
    window.__adult = (age) => { const d = age - s.age; s.age = age; s.birthYear = s.year - age; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d; s.illness = null; __close(); };
    window.__job = () => { s.job = generateJob(); s.job.salary = Math.round(c().wage * 1.3); s.workHours = 40; s.cash = c().cost * 4; __close(); return s.job; };
    // Найти новость «по зерну» вида kind: перебираем зерно мира (s.inf294.seed), пока не найдётся.
    window.__find = (kind, ccs, pred) => { const keep = s.inf294.seed; for (let i = 0; i < 400; i++) { s.inf294.seed = keep + '|f' + i; for (const cc of ccs) { const e = gen333(cc).find(e => e.kind === kind && (!pred || pred(e))); if (e) return { e, seed: s.inf294.seed }; } } s.inf294.seed = keep; return null; };
  });
  return { pg, ctx, errors };
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без news333*.js' : 'код: news333*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 0. Подключение ----------
    {
      const ORD = require('./order_check');
      const order = ORD.scripts(INDEX0);
      const d = order.indexOf('news333-data.js'), j = order.indexOf('news333.js'), w = order.indexOf('news333-win.js');
      const m = order.indexOf('migr332.js'), f90 = order.indexOf('fixes27590-data.js'), k = order.indexOf('forks306.js'), g = order.indexOf('gate277b.js'), cw = order.indexOf('country331-win.js');
      check(BASE || d > m && j === d + 1 && f90 > j && k > j && order.indexOf('fixes27591.js') > j && ORD.tail(order, j, k), '0. news333-data.js и news333.js — после migr332*.js, перед fixes27590*.js, fixes27591.js и forks306.js', order.slice(m - 1, f90 + 2));
      check(BASE || w > cw && w < g && ORD.tail(order, w, g), '0. news333-win.js — после country331-win.js, до gate277b.js', order.slice(cw, g + 1));
      check(BASE || /news333:\s*333/.test(D('tools/order_check.js')), '0. order_check: LATE.news333');
      const raw = D('offline-assets.json'), off = JSON.parse(raw);
      check(BASE || ['news333.js', 'news333-data.js', 'news333-win.js'].every(f => off.includes(f)) && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: три файла, по алфавиту');
      check(BASE || /life-offline-317\.(8[6-9]|9\d|1\d\d|[2-9]\d\d)/.test(D('offline-worker.js')), '0. имя кэша поднято (life-offline-317.86 или новее)');
      const dd = D('director277-data.js');
      check(BASE || /\['must',\{g:'Новости'\}\]/.test(dd) && /pendingClass277\.draft333='answer'/.test(dd) && /pendingClass277\.cn333='answer'/.test(dd) && /noticeClass277\.draft333='ordinary'/.test(dd), '0. director277-data.js: классы записей, окон и пунктов');
      check(BASE || /director277-data\.js\?v=317\.(8[5-9]|9\d|1\d\d|[2-9]\d\d)/.test(INDEX0), '0. director277-data.js ?v=317.85 или новее');
      const ta = D('tools/text_audit.py');
      check(BASE || /LIVE_DATA = \{[^}]*'news333-data\.js'/.test(ta) && /MARKUP_FILES = \{[^}]*'news333-data\.js'/.test(ta), '0. news333-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
      const src = BASE ? '' : (D('news333.js') + D('news333-data.js') + D('news333-win.js')).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random\s*\(/.test(src) && !/\(\?<[!=]/.test(src) && !/Date\.now/.test(src), '0. новый код не бросает Math.random, не читает Date.now, без lookbehind');
      check(BASE || /news333/.test(D('CLAUDE.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-333.txt')) && fs.existsSync(path.join(ROOT, 'docs/plans/news/texts-333.md')), '0. CLAUDE.md, CHANGES-333.txt, docs/plans/news/texts-333.md');
    }

    // ---------- 1–5, 8, 9: Южная Корея, мальчик 17 лет ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'kr' });
      const r = await ev(pg, () => {
        const out = {};
        const CC = (typeof countriesOf === "function" ? countriesOf() : Object.keys(countries)) /* 358: готовые страны */;
        // --- 1. таблицы ---
        out.n = CC.length;
        out.draftAll = CC.every(cc => news333Draft[cc] && /^[ABC]$/.test(news333Draft[cc].c) && news333Draft[cc].src);
        const ids = news333Real.map(r => r.id);
        out.realOk = new Set(ids).size === ids.length && news333Real.every(r => /^[ABC]$/.test(r.c) && r.t && r.x && countries[r.cc] && r.y <= 2026);
        out.pastAll = CC.filter(cc => !real333(cc).length);
        out.pastKr = real333('kr').map(e => e.ay + ' ' + full333(e)[0]);
        out.kindsAll = Object.entries(news333Kinds).every(([k, K]) => K.w && Number.isFinite(K.w._));
        // Тексты всех видов: по нескольким зёрнам все новости всех стран дают заголовок и текст без {}.
        const keep = s.inf294.seed, seen = {}, badT = [];
        for (let i = 0; i < 6; i++) { s.inf294.seed = keep + '|t' + i; for (const cc of CC) for (const e of [...all333(cc)]) { seen[e.kind] = (seen[e.kind] || 0) + 1; const [t, x] = full333(e); if (!t || !x || /[{}\[\]]/.test(t + x) || /undefined|NaN|null/.test(t + x)) badT.push(cc + ':' + e.kind + ':' + t + ' / ' + x); } }
        s.inf294.seed = keep;
        out.seen = seen; out.badT = badT.slice(0, 6);
        // --- 2. мир по зерну ---
        const R = __rand();
        const w1 = JSON.stringify(CC.map(cc => gen333(cc).map(e => e.id + ':' + JSON.stringify(e.v))));
        genCache333 = { k: null, m: {} };
        const w2 = JSON.stringify(CC.map(cc => gen333(cc).map(e => e.id + ':' + JSON.stringify(e.v))));
        s.inf294.seed = keep + '|other'; const w3 = JSON.stringify(CC.map(cc => gen333(cc).map(e => e.id))); s.inf294.seed = keep;
        out.randGen = R();
        out.same = w1 === w2; out.differ = w1 !== w3;
        // частота и тяжёлые
        let n = 0, dec = 0, heavyBad = 0, onceBad = 0;
        for (let i = 0; i < 4; i++) {
          s.inf294.seed = keep + '|q' + i;
          for (const cc of CC) {
            const L = gen333(cc); n += L.length; dec += (news333Cfg.last - news333Cfg.fut + 1) / 10;
            const hv = L.filter(e => e.heavy); for (let j = 1; j < hv.length; j++) if (hv[j].ay - hv[j - 1].ay < news333Cfg.heavyGap) heavyBad++;
            for (const [k, K] of Object.entries(news333Kinds)) if (K.once && L.filter(e => e.kind === k).length > 1) onceBad++;
          }
        }
        s.inf294.seed = keep;
        out.perDecade = Math.round(n / dec * 100) / 100; out.heavyBad = heavyBad; out.onceBad = onceBad;
        // news333(cc, Y) — чистая, без записи
        const s0 = SNAP(); news333('kr', 2080); news333('de'); all333('ru'); out.pureNews = SNAP() === s0;
        return out;
      });
      if (r.error) check(false, '1–2: ошибка', r.error);
      else {
        check(r.n === require('./lib/countries').ALL.length /* 360: и kz */ && r.draftAll, '1. служба: строка на все 25 стран с уверенностью и источником');
        check(r.realOk, '1. прошлое: список настоящих событий — id уникальны, уверенность A/B/C, год до 2026');
        check(r.pastAll && !r.pastAll.length && r.pastKr?.length >= 3, '1. прошлые новости есть у всех 25 стран (шаги таблиц законов и список)', r);
        note('Корея, прошлое: ' + (r.pastKr || []).join('; '));
        check(r.kindsAll && r.seen && ['marry', 'adopt', 'donor', 'poly', 'ivf', 'tob', 'retire', 'dual', 'week', 'draftBack', 'draftEnd', 'metro', 'plant', 'games', 'tourism', 'holiday', 'vote16', 'sugar', 'vape', 'champion', 'strike', 'recession', 'recovery', 'hand'].every(k => r.seen[k] > 0), '1. все виды новостей встречаются (по шести зёрнам)', r.seen);
        check(Array.isArray(r.badT) && !r.badT.length, '1. у каждой новости — заголовок и текст без пустых подстановок', r.badT);
        check(r.same && r.differ && r.randGen === 0, '2. мир по зерну: тот же при пересчёте, другой у другого зерна, Math.random не тратится', r);
        check(r.perDecade >= .8 && r.perDecade <= 1.6 && r.heavyBad === 0 && r.onceBad === 0, '2. 1–2 новости на страну за десятилетие, тяжёлые не чаще раза в 8 лет, «один раз» — один раз', r);
        note('новостей «по зерну» на страну за десятилетие: ' + r.perDecade);
        check(r.pureNews, '2. news333(cc, год) — без записи в s');
      }

      // --- 4. механика: законы ---
      const m = await ev(pg, () => {
        __adult(25); const out = {}, keep = s.inf294.seed;
        const at = (f, e, y) => { const k = s.inf294.seed; return f(); };
        const law = (kind, ccs, pred, fn) => { const f = __find(kind, ccs, pred); if (!f) return { none: kind }; const e = f.e, before = fn(e.cc, e.ey - 1), after = fn(e.cc, e.ey); s.inf294.seed = keep; return { cc: e.cc, ey: e.ey, v: e.v, before, after }; };
        out.marry = law('marry', ['pl', 'jp', 'kr', 'it'], null, (cc, y) => law27580(cc, y));
        out.adopt = law('adopt', ['it', 'jp', 'pl'], null, (cc, y) => law27519(cc, y).adoptPair);
        out.donor = law('donor', ['kr', 'cn', 'jp', 'pl'], null, (cc, y) => law27519(cc, y).donorF);
        out.poly = law('poly', ['eg', 'ma', 'id', 'in', 'za'], null, (cc, y) => poly27588(cc, y).need);
        out.ivf = law('ivf', ['ru', 'us', 'br', 'cn'], null, (cc, y) => embryoMax287(cc, y));
        out.tob = law('tob', ['uk', 'de', 'nl', 'fr'], null, (cc, y) => lawTeen289(cc, y).tob);
        out.retire = law('retire', ['kr', 'jp', 'it'], null, (cc, y) => retireAge283(cc, y, 'm'));
        out.dual = law('dual', ['kr', 'jp', 'es'], null, (cc, y) => { const k = s.year; s.year = y; try { return citizenshipRules231[cc].dual; } finally { s.year = k; } });
        out.week = law('week', ['nl', 'no', 'de', 'uk'], null, (cc, y) => norm331(cc, 'work.h', y));
        out.draftBack = law('draftBack', ['de', 'pl', 'rs'], null, (cc, y) => norm331(cc, 'draft', y));
        out.draftEnd = law('draftEnd', ['mx', 'br', 'th'], null, (cc, y) => norm331(cc, 'draft', y));
        out.draftWomen = law('draftWomen', ['kr'], null, (cc, y) => norm331(cc, 'who', y));
        // нормы: четырёхдневка снижает ось «работа» постепенно за 5 лет
        { const f = __find('week', ['nl', 'no', 'de', 'uk']); if (f) { const e = f.e; out.norm = [norm331(e.cc, 'axis.work', e.ey - 1), norm331(e.cc, 'axis.work', e.ey + 1), norm331(e.cc, 'axis.work', e.ey + 6), norm2772(e.cc, 'work', e.ey + 6)]; } s.inf294.seed = keep; }
        // двойное гражданство Германии: 2023 — нет, 2024 — да (новая жизнь)
        { const k = s.year; s.year = 2023; out.de23 = citizenshipRules231.de.dual; s.year = 2024; out.de24 = citizenshipRules231.de.dual; s.year = 2023; out.no19 = (s.year = 2019, citizenshipRules231.no.dual); s.year = k; }
        // шоки 294
        out.shocks = shocks333('tr').filter(e => e.kind !== 'recovery').map(e => e.ay).join(',') === shocks294('tr').filter(x => x.y >= 2026).map(x => x.y).join(',');
        // город: метро, завод, Олимпиада/туристы
        { const f = __find('metro', ['kr']); if (f) { const e = f.e, ky = s.year, km = s.clock.month; const rc = residenceCity; window.residenceCity = () => e.city; const v = { format: 'office', country: 'kr', city: e.city, area: 'suburb' };
          s.year = e.ey - 1; const a = commuteFor16(v); s.year = e.ey + 1; const b = commuteFor16(v); s.year = ky; s.clock.month = km; window.residenceCity = rc; out.metro = [a, b]; } s.inf294.seed = keep; }
        { const f = __find('plant', ['kr']); if (f) { const e = f.e, ky = s.year, km = s.clock.month; __job(); s.job.workplace = { ...(s.job.workplace || {}), country: 'kr', city: e.city }; const co = { finance: 50, size: 'large' };
          s.year = e.ay - 1; const a = layoffRisk231(co); s.year = e.ay; s.clock.month = e.am; const b = layoffRisk231(co); s.year = e.ay + 3; const c3 = layoffRisk231(co); s.year = ky; s.clock.month = km; s.job = null; out.plant = [a, b, c3]; } s.inf294.seed = keep; }
        { const f = __find('tourism', ['kr', 'jp', 'es']); if (f) { const e = f.e, ky = s.year, km = s.clock.month; s.year = e.ay - 1; const a = housingQuote97(e.cc, e.city, 'center', 50, .5); s.year = e.ay; s.clock.month = e.am; const b = housingQuote97(e.cc, e.city, 'center', 50, .5); s.year = ky; s.clock.month = km; out.tour = a && b ? b.rent / a.rent : null; } s.inf294.seed = keep; }
        // тяга нормы поколения: у старшего родителя норма своей молодости (после новости о четырёхдневке)
        { const f = __find('week', ['nl', 'no', 'de', 'uk']); if (f) { const e = f.e, ky = s.year; s.year = e.ey + 15; const old = person('Мать', 70, 'f', e.cc), young = person('Мать', 22, 'f', e.cc); old.character43 = { ids: [] }; young.character43 = { ids: [] }; old.values2772 = []; young.values2772 = [];
          out.pull = [normPull2772(old, 'work'), normPull2772(young, 'work')]; s.year = ky; } s.inf294.seed = keep; }
        genCache333 = { k: null, m: {} };
        return out;
      });
      const m2 = await ev(pg, () => {
        const out = {}, keep = s.inf294.seed, CC = (typeof countriesOf === "function" ? countriesOf() : Object.keys(countries)) /* 358: готовые страны */;
        // восстановление — только после рецессии; праздники страны не повторяются
        let recBad = 0, holBad = 0;
        for (let i = 0; i < 8; i++) { s.inf294.seed = keep + '|h' + i; shockCache333 = { k: null, m: {} };
          for (const cc of CC) { const L = shocks333(cc); for (const e of L.filter(e => e.kind === 'recovery')) if (!L.some(x => x.kind === 'recession' && x.ay === e.ay - 1)) recBad++;
            const H = gen333(cc).filter(e => e.kind === 'holiday').map(e => e.v); if (new Set(H).size !== H.length) holBad++; } }
        s.inf294.seed = keep; shockCache333 = { k: null, m: {} }; genCache333 = { k: null, m: {} };
        out.recBad = recBad; out.holBad = holBad;
        // «Путь к гражданству» 332: Корея разрешила двойное — строка о прежнем гражданстве не спорит
        const f = __find('dual', ['kr']);
        if (f) { const ky = s.year; s.year = f.e.ey + 1; out.cit = migr332Cit.kr.dual; out.rule = citizenshipRules231.kr.dual; s.year = ky; s.inf294.seed = keep; genCache333 = { k: null, m: {} }; }
        out.citNow = migr332Cit.kr.dual;
        return out;
      });
      check(!m2.error && m2.recBad === 0 && m2.holBad === 0, '4. «Экономика снова растёт» — только после рецессии; праздник страны не повторяется', m2);
      check(m2.rule === true && /можно оставить/.test(m2.cit || '') && !/можно оставить/.test(m2.citNow || ''), '4. «Путь к гражданству» 332: после новости о двойном гражданстве строка о прежнем — по закону года', m2);
      // Прогноз = факт, когда новость двигает пенсионный возраст внутри окна прогноза (конец работы — по году дня рождения).
      {
        const { pg: p2, ctx: c2 } = await page(browser, { country: 'de', seed: 41 });
        const rr = await ev(p2, () => {
          if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0;
          const keep = s.inf294.seed; let f = null;
          for (let i = 0; i < 600 && !f; i++) { s.inf294.seed = keep + '|r' + i; genCache333 = { k: null, m: {} }; const e = gen333('de').find(e => e.kind === 'retire' && e.v > 0 && e.ey <= 2080); if (e) f = e; }
          if (!f) return { none: 1 };
          const old = retireAge283('de', f.ey - 1, s.gender);
          s.year = f.ey - 1; s.clock.month = 8; s.birthMonth = 11;
          __adult(Math.floor(old) - 1); s.birthYear = s.year - s.age; __job();
          const F = forecast27514(6), fact = [];
          const rand = Math.random; Math.random = () => .1 + .89 * rand();
          try { for (let k = 0; k < 6; k++) { __month(); fact.push(Math.round(s.cash)); } } finally { Math.random = rand; }
          return { d: F.map((x, i) => Math.round(x.cash) - fact[i]) };
        });
        check(!rr.error && !rr.none && rr.d.every(x => Math.abs(x) <= 2), '4. прогноз = факт, когда пенсионный возраст повышают внутри окна прогноза', rr);
        await c2.close();
      }
      if (m.error) check(false, '4: ошибка', m.error);
      else {
        const L = (k, lab, ok) => { const x = m[k]; check(x && !x.none && ok(x), '4. ' + lab, x); };
        L('marry', 'брак пары одного пола: law27580 видит шаг новости с года вступления', x => x.after === x.v && x.before !== x.v);
        L('adopt', 'усыновление вдвоём: law27519().adoptPair', x => x.after === true && x.before === false);
        L('donor', 'донорское ЭКО женщине без партнёра: law27519().donorF', x => x.after === true && x.before === false);
        L('poly', 'многобрачие строже: poly27588().need', x => x.after === x.v && x.before !== x.v);
        L('ivf', 'меньше эмбрионов: embryoMax287', x => x.after === x.v && x.before > x.v);
        L('tob', 'сигареты с 21: lawTeen289().tob', x => x.after === 21 && x.before < 21);
        L('retire', 'пенсионный возраст: retireAge283 сдвинут на шаг новости', x => Math.abs(x.after - x.before - x.v) < .3);
        L('dual', 'двойное гражданство: citizenshipRules231[cc].dual по году', x => x.after === true && x.before === false);
        L('week', 'четырёхдневка: norm331(cc, work.h)', x => x.after === x.v && x.before > x.v);
        L('draftBack', 'призыв вернули: norm331(cc, draft)', x => x.after === x.v.m && x.before === 0);
        L('draftEnd', 'призыв отменили: norm331(cc, draft) = 0', x => x.after === 0 && x.before > 0);
        L('draftWomen', 'Корея: призыв женщин — norm331(kr, who) = all', x => x.after === 'all' && x.before === 'm');
        check(Array.isArray(m.norm) && m.norm[1] < m.norm[0] && m.norm[2] < m.norm[1] && m.norm[3] === m.norm[2], '4. новость сдвигает норму постепенно (norm331 → norm2772)', m.norm);
        check(m.de23 === false && m.de24 === true && m.no19 === false, '4. настоящее прошлое: двойное гражданство Германии с 2024, Норвегии с 2020', m);
        check(m.shocks === true, '4. рецессии и девальвации — из рядов 294 (shocks294), те же годы');
        check(Array.isArray(m.metro) && m.metro[1] < m.metro[0], '4. метро: дорога по городу на общественном транспорте короче', m.metro);
        check(Array.isArray(m.plant) && m.plant[1] > m.plant[0] && m.plant[2] === m.plant[0], '4. закрытие завода: риск сокращения в городе выше 2 года', m.plant);
        check(m.tour > 1.05 && m.tour < 1.2, '4. туристический бум: новые объявления в городе дороже', m.tour);
        check(Array.isArray(m.pull) && m.pull[0] > m.pull[1], '4. старшие держат нормы своей молодости (normPull2772)', m.pull);
      }

      // --- 3. «Как в жизни» ---
      const lf = await ev(pg, () => {
        const out = {}, keep = s.inf294.seed;
        const f = __find('marry', ['pl', 'jp', 'it']); if (!f) return { none: 1 };
        const e = f.e, ky = s.year;
        s.year = e.ey + 1; setMode333('life'); out.kept = law27580(e.cc, e.ey + 1) === e.v; out.runs = JSON.stringify(s.news333.runs);
        out.after = gen333(e.cc).every(x => x.ay <= e.ey + 1);
        s.year = ky; s.news333.runs = []; genCache333 = { k: null, m: {} }; out.lifeOnly = (typeof countriesOf === "function" ? countriesOf() : Object.keys(countries)) /* 358: готовые страны */.every(cc => !gen333(cc).length);
        out.plLaw = law27580('pl', 2090) === 'none' && retireAge283('kr', 2100, 'm') === (typeof pensionTable283 !== 'undefined' ? (() => { let a = pensionTable283.kr.age[0]; for (const st of pensionTable283.kr.age) if (st[0] <= 2100) a = st; return a[1]; })() : 0);
        out.menu = __cap(() => futureMenu333(), /Будущее/);
        setMode333('rand'); out.back = JSON.stringify(s.news333.runs);
        s.news333.runs = [[news333Cfg.fut, 9999]]; s.news333.mode = 'rand'; s.inf294.seed = keep; genCache333 = { k: null, m: {} };
        out.set = __cap(() => settings277(), /Настройки/);
        return out;
      });
      check(!lf.error && !lf.none && lf.kept && lf.after, '3. «как в жизни»: случившееся остаётся, новое по зерну — нет', lf);
      // Переключение в год Y не меняет объявленного и действующего: все зёрна, страны и годы (проба p2 проверки 333).
      const tg = await ev(pg, () => {
        const keep = s.inf294.seed, out = { n: 0, bad: 0, samples: [] }, yk = s.year;
        const lawsAt = (cc, Y) => JSON.stringify([law27580(cc, Y), law27519(cc, Y)?.adoptPair, law27519(cc, Y)?.donorF, poly27588(cc, Y)?.need, embryoMax287(cc, Y), lawTeen289(cc, Y)?.tob, retireAge283(cc, Y, 'm'), citizenshipRules231[cc]?.dual, norm331(cc, 'draft', Y), norm331(cc, 'who', Y), norm331(cc, 'work.h', Y), norm331(cc, 'fam.press', Y)]);
        for (let i = 0; i < 12; i++) { s.inf294.seed = keep + '|t' + i;
          for (const Y of [2031, 2036, 2044, 2052, 2063]) {
            s.year = Y; s.news333.runs = [[news333Cfg.fut, 9999]]; genCache333 = { k: null, m: {} };
            const A = {}; for (const cc of (typeof countriesOf === "function" ? countriesOf() : Object.keys(countries)) /* 358: готовые страны */) A[cc] = gen333(cc).filter(e => e.ay <= Y).map(e => e.id).join(',') + '|' + lawsAt(cc, Y);
            setMode333('life');
            for (const cc of (typeof countriesOf === "function" ? countriesOf() : Object.keys(countries)) /* 358: готовые страны */) { out.n++; const b = gen333(cc).filter(e => e.ay <= Y).map(e => e.id).join(',') + '|' + lawsAt(cc, Y); if (b !== A[cc]) { out.bad++; if (out.samples.length < 3) out.samples.push(cc + ' ' + Y); } }
            s.news333.mode = 'rand';
          } }
        s.inf294.seed = keep; s.year = yk; s.news333.runs = [[news333Cfg.fut, 9999]]; s.news333.mode = 'rand'; genCache333 = { k: null, m: {} };
        return out;
      });
      check(!tg.error && tg.n === 12 * 5 * require('./lib/countries').ALL.length /* 360: и kz */ && tg.bad === 0, '3. «как в жизни» в год Y: объявленное и действующее не меняется (12 зёрен × 25 стран × 5 лет)', tg);
      check(lf.lifeOnly && lf.plLaw, '3. «как в жизни» с начала: новостей по зерну нет, законы после 2026 стоят (Польша, пенсия Кореи)', lf);
      check(lf.menu?.o?.length === 2 && lf.set?.o?.some(o => /^Будущее · /.test(o.label)), '3. «Помощь» → «Настройки» → «Будущее · …»: два варианта', lf.set?.o?.map(o => o.label));

      // --- 5. Записи ---
      const rc = await ev(pg, () => {
        const out = {};
        __adult(20);
        s.news333.lym = nowYM333(); s.news333.lcc = s.country;
        // подставная новость своей страны и чужого города
        const now = nowYM333(), y = Math.floor((now + 1) / 12), mo = (now + 1) % 12;
        const keepR = real333; const city = residenceCity(), other = cities333('kr').find(c => c !== city);
        real333 = cc => cc === 'kr' ? [...keepR(cc), { id: 'test1', src: 'real', cc, kind: 'holiday', v: 'День проверки', ay: y, am: mo, ey: y, em: mo, c: 'C' }, { id: 'test2', src: 'gen', cc, kind: 'metro', v: true, city: other, ay: y, am: mo, ey: y + 2, em: mo, c: 'C' }] : keepR(cc);
        const n0 = s.log.length; __month(); __month();
        const got = s.log.slice(0, s.log.length - n0).filter(e => e.tag === 'Новости');
        out.got = got.map(e => e.title + ': ' + e.text);
        // ребёнку — без записи
        s.age = 8; const n1 = s.log.length; real333 = cc => cc === 'kr' ? [...keepR(cc), { id: 'test3', src: 'real', cc, kind: 'holiday', v: 'День детей', ay: Math.floor((nowYM333() + 1) / 12), am: (nowYM333() + 1) % 12, ey: 2099, em: 0, c: 'C' }] : keepR(cc);
        __month(); out.kid = s.log.slice(0, s.log.length - n1).filter(e => e.tag === 'Новости').length; s.age = 20;
        real333 = keepR;
        // окно «Новости страны»: не пишет
        const s0 = SNAP(); out.win = __cap(() => newsMenu333(), /Новости страны/); out.winRows = out.win?.x?.split('\n').length; out.pure = SNAP() === s0;
        out.cc331 = __cap(() => countryMenu331('kr'), /Как здесь принято/); out.pure331 = SNAP() === s0;
        out.find = actionCatalog24().some(a => a.id === 'news333');
        out.heads = __cap(() => newsMenu333('de'), /Новости страны/)?.x || '';
        // пропущенные месяцы (откат) — без пачки записей
        { const nA = nowYM333() + 2, nB = nowYM333() - 10; real333 = cc => cc === 'kr' ? [...keepR(cc), { id: 'test4', src: 'real', cc, kind: 'holiday', v: 'День после отката', ay: Math.floor(nA / 12), am: nA % 12, ey: 2099, em: 0, c: 'C' }, { id: 'test5', src: 'real', cc, kind: 'holiday', v: 'День пропущенный', ay: Math.floor(nB / 12), am: nB % 12, ey: 2099, em: 0, c: 'C' }] : keepR(cc);
          s.news333.lym = nowYM333() - 30; const n2 = s.log.length; for (let i = 0; i < 4; i++) __month(); out.gap = s.log.slice(0, s.log.length - n2).filter(e => e.tag === 'Новости').map(e => e.text); real333 = keepR; }
        return { ...out, win: out.win?.t, cc331: out.cc331?.o?.map(o => o.label) };
      });
      check(!rc.error && rc.got?.length === 1 && /Новый праздник/.test(rc.got[0]) && /День проверки/.test(rc.got[0]), '5. новость своей страны — одна запись «Истории» (тег «Новости»); метро чужого города — без записи', rc);
      check(rc.kid === 0, '5. ребёнку до 12 — без записи', rc.kid);
      check(/Было: \d+ новост/.test(rc.heads), '5. в окне «Новости страны» — заголовки разделов («Было: N новостей»)', rc.heads);
      check(Array.isArray(rc.gap) && rc.gap.length === 1 && /День после отката/.test(rc.gap[0]), '5. пропущенные месяцы (откат на прежнюю сборку) — без записей задним числом, дальше — как обычно', rc.gap);
      check(rc.pure && rc.pure331 && rc.win === 'Новости страны' && rc.cc331?.includes('Новости страны') && rc.find, '5. окно «Новости страны» — из «Найти действие» и «Как здесь принято»; отрисовка не пишет', rc);

      // --- 9. месяцы без NaN, отрисовка не пишет ---
      const nn = await ev(pg, () => {
        const out = {}; try { for (let i = 0; i < 14; i++) __month(); } catch (e) { out.err = String(e && e.stack || e).slice(0, 300); }
        out.bad = __bad(); const s0 = SNAP(); render(); out.pure = SNAP() === s0; out.err333 = window.__err333 || null; return out;
      });
      check(!nn.err && !nn.err333 && !nn.bad?.length && nn.pure, '9. 14 месяцев без нечисел и ошибок; отрисовка не пишет', nn);
      check(!errors.length, '1–5. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 6. Призыв ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'kr', age: '17' });
      const dr = await ev(pg, () => {
        const out = {};
        news333Draft.kr.sel = 1;
        __adult(18); s.news333.young = true; s.news333.dr = {}; s.news333.mt = null;
        out.elig = drEligible333();
        s.clock.running = false; __room(); advanceMonth();
        out.q = s.pending.map(q => q.type).join(',');
        out.plan = JSON.stringify(s.news333.dr.plan || null);
        out.item = decisionItems24().some(i => i.ref?.kind === 'draft333');
        // окно через шлюз
        out.win = __cap(() => { if (s.pending[0]?.type !== 'draft333') { const i = s.pending.findIndex(q => q.type === 'draft333'); if (i > 0) s.pending.unshift(...s.pending.splice(i, 1)); } resolvePending(); }, /Повестка/);
        s.pending = []; if ($('#modal').open) closeModal();
        out.defer = out.win?.o?.find(o => /Отсрочка/.test(o.label));
        return { ...out, win: out.win && { t: out.win.t, o: out.win.o.map(o => o.label + (o.disabled ? ' [серая: ' + o.why + ']' : '')) } };
      });
      check(!dr.error && dr.elig && /draft333/.test(dr.q) && dr.plan !== 'null' && dr.item, '6. в 18 — повестка: окно в очереди (шлюз) и пункт «Ожидают ответа»', dr);
      check(dr.win?.t === 'Повестка' && dr.win.o.some(o => /^Служить · \d+ мес\./.test(o)) && dr.win.o.some(o => /^Отсрочка · учёба \[серая/.test(o)) && dr.win.o.some(o => /Уехать из страны/.test(o)), '6. окно: служить, отсрочка (серая без учёбы — с причиной), уехать', dr.win);
      // служба: работа — отпуск 302, неделя, довольствие; прогноз = факт
      const sv = await ev(pg, () => {
        const out = {};
        if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0;
        __job(); s.cash = c().cost * 3;
        const dr = s.news333.dr, P = dr.plan; out.t0 = P.t0 - s.clock.ticks;
        P.ok = 1;
        // прогноз до начала службы и факт по месяцам
        const F = forecast27514(6), B = []; const fact = [];
        const rand = Math.random; Math.random = () => .1 + .89 * rand();
        try { for (let k = 0; k < 6; k++) { B.push(monthlyBudget()); const c0 = s.cash; __month(); fact.push({ cash: s.cash, d: s.cash - c0 }); } } finally { Math.random = rand; }
        out.fc = F.map(f => Math.round(f.cash)); out.fact = fact.map(f => Math.round(f.cash));
        out.serve = !!dr.serve; out.leave = leaveNow302(s.clock.ticks); out.pay = pay333(s.clock.ticks);
        out.sched = schedule23().draft333; out.week = (week276().lines || []).some(l => l.key === 'draft333');
        out.hero = heroAt278().at; out.jobH = jobHours27516();
        out.line = at27514(1, lines27514).inc.some(l => l.id === 'draft333');
        out.recs = s.log.filter(e => e.tag === 'Служба').map(e => e.title);
        // конец службы
        for (let i = 0; i < 24 && dr.serve; i++) __month();
        out.done = JSON.stringify(dr.done); out.leaveAfter = leaveNow302(s.clock.ticks);
        out.recs2 = s.log.filter(e => e.tag === 'Служба').map(e => e.title);
        return out;
      });
      const diffs = (sv.fc || []).map((f, i) => f - sv.fact?.[i]);
      check(!sv.error && sv.serve && sv.leave === true && sv.pay > 0 && sv.sched === 50 && sv.week && sv.hero === 'service' && /служба/.test(sv.jobH) && sv.line, '6. служба: работа на паузе (отпуск 302), неделя — служба, «на службе», довольствие строкой «Финансов»', sv);
      check(diffs.length === 6 && diffs.every(x => Math.abs(x) <= 2), '6. прогноз = факт через начало службы (зарплата → довольствие)', { diffs, fc: sv.fc, fact: sv.fact });
      check(/served/.test(sv.done || '') && sv.leaveAfter === false && sv.recs2?.includes('Служба окончена') && sv.recs2?.includes('Служба началась'), '6. служба кончается: запись, работа снова идёт', sv);
      check(!errors.length, '6. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }
    // работа после повестки, отклики и поиск на службе, учёба, перепроверка в t0, отъезд со службы
    {
      const { pg, ctx, errors } = await page(browser, { country: 'kr', age: '17' });
      const o = await ev(pg, () => {
        const out = {};
        if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0;
        news333Draft.kr.sel = 1;
        const fresh = () => { s.news333.dr = {}; s.news333.mt = null; s.pending = []; delete s.hours302; s.job = null; };
        __adult(18); s.news333.young = true; fresh();
        // 1) работа найдена ПОСЛЕ повестки (s.hours302 не было) — на службе зарплаты нет, неделя без работы
        __room(); advanceMonth(); s.pending = []; __close();
        out.idlePlan = idleNow305(path16());
        __job(); out.z0 = !!s.hours302; s.cash = c().cost * 3;
        const F = forecast27514(5), fact = [], rows = [];
        const rand = Math.random; Math.random = () => .1 + .89 * rand();
        try { for (let k = 0; k < 5; k++) { const L = at27514(1, lines27514); rows.push({ own: Math.round(L.inc.find(l => l.id === 'own')?.v || 0), svc: !!svc333(s.clock.ticks + 1) }); __month(); fact.push(Math.round(s.cash)); } } finally { Math.random = rand; }
        out.rows = rows; out.d = F.map((f, i) => Math.round(f.cash) - fact[i]);
        out.serve = !!s.news333.dr.serve; out.week = (() => { const q = schedule23(); return { work: q.work, draft: q.draft333 }; })();
        // 2) на службе: отклик серый с причиной, «первую работу» сами не ищут, своё дело не «на месте»
        s.job = null;
        const v = (path16().vacancies || [])[0] || { id: 'v', title: 'x', profession: 'courier', country: 'kr', city: residenceCity(), salary: 1, format: 'office' };
        out.why = (jobEligibility16(v).why || []).join('; ');
        out.idle = idleNow305(path16()); out.bp = typeof businessPresent263 === 'function' ? businessPresent263({ mode263: 'self' }) : false;
        // 3) учёба, начатая на службе, — на паузе; конец службы снимает паузу без окна
        const P = (typeof programs16 !== 'undefined' ? programs16 : []).find(p => p && p.country === 'kr') || null;
        path16().study = { id: 'st333', program: P ? P.id : 'x', status: 'active', progress: 1, payer: 'self' }; __month();
        out.studyPaused = path16().study?.status;
        const S = s.news333.dr.serve; if (S) { s.clock.ticks = S.t0 + S.m - 1; } __month(); out.studyAfter = path16().study?.status; out.modal = $('#modal').open; out.done = JSON.stringify(s.news333.dr.done);
        path16().study = null;
        // 4) studying333 видит принятую заявку
        path16().applications = [{ id: 'a333', status: 'accepted' }]; out.acc = studying333(); path16().applications = [];
        // 5) в t0 призыв отменили — службы нет
        s.news333.dr = {}; s.news333.mt = null; __room(); advanceMonth(); s.pending = []; __close();
        const P2 = s.news333.dr.plan; const keepN = norm331; norm331 = (cc, k, y, ...r) => k === 'draft' ? 0 : keepN(cc, k, y, ...r);
        out.payOff = pay333(P2.t0); for (let i = 0; i < 4; i++) __month(); norm331 = keepN;
        out.off = { serve: !!s.news333.dr.serve, rec: s.log.some(e => e.title === 'Повестку отозвали') };
        // 6) уехали за границу на службе — служба и довольствие прерваны
        s.news333.dr = {}; s.news333.mt = null; __room(); advanceMonth(); s.pending = []; __close(); for (let i = 0; i < 4; i++) __month();
        out.wasServe = !!s.news333.dr.serve; s.country = 'jp'; out.payAbroad = pay333(s.clock.ticks + 1); __month();
        out.left = { serve: !!s.news333.dr.serve, done: JSON.stringify(s.news333.dr.done), rec: s.log.some(e => e.title === 'Служба прервана') }; s.country = 'kr';
        return out;
      });
      check(!o.error && o.z0 === false && o.serve && o.week.work === 0 && o.week.draft === 50 && o.rows.filter(r => r.svc).every(r => r.own === 0) && o.rows.some(r => r.svc), '6. работа, найденная после повестки, на службе — на паузе: зарплаты нет (строка own = 0), в неделе только служба', o);
      check(o.d && o.d.every(x => Math.abs(x) <= 2), '6. прогноз = факт: работа после повестки и начало службы', o.d);
      check(o.idlePlan === false && o.idle === false && /на службе/.test(o.why) && o.bp === false, '6. на службе: отклик серый («Вы на службе до …»), первую работу сами не ищут, своё дело — не на месте', o);
      check(o.studyPaused === 'paused' && o.studyAfter === 'active' && !o.modal && /served/.test(o.done || ''), '6. учёба, начатая на службе, — на паузе; конец службы снимает паузу без окна', o);
      check(o.acc === true, '6. отсрочка видит принятую заявку на учёбу');
      check(o.payOff === 0 && o.off && !o.off.serve && o.off.rec, '6. призыв отменили до начала службы — службы нет, довольствия в прогнозе нет', o);
      check(o.wasServe && o.payAbroad === 0 && o.left && !o.left.serve && /left/.test(o.left.done) && o.left.rec, '6. уехали из страны на службе — служба и довольствие прерваны', o);
      check(!errors.length, '6. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }
    // отсрочка, плата, уехать, суббота, не призвали
    {
      const { pg, ctx, errors } = await page(browser, { country: 'tr', age: '17' });
      const o = await ev(pg, () => {
        const out = {};
        const fresh = () => { s.news333.dr = {}; s.news333.mt = null; s.pending = []; };
        news333Draft.tr.sel = 1; __adult(18); s.news333.young = true;
        // плата
        fresh(); s.cash = c().cost * 2; __room(); advanceMonth();
        const w = __cap(() => openDecision24('draft333', 'x'), /Повестка/);
        const buy = w?.o?.find(o => /Заплатить вместо службы/.test(o.label)); const c0 = s.cash;
        if (buy && !buy.disabled) buy.fn(); out.buy = { fee: c0 - s.cash, cost: c().cost, done: JSON.stringify(s.news333.dr.done) };
        // отсрочка
        const ks = studying333; let studying = true; studying333 = () => studying; fresh(); __room(); advanceMonth();
        const w2 = __cap(() => openDecision24('draft333', 'x'), /Повестка/); const d = w2?.o?.find(o => /Отсрочка/.test(o.label));
        if (d && !d.disabled) d.fn(); out.defer = { dis: d?.disabled, defer: !!s.news333.dr.defer, plan: !!s.news333.dr.plan };
        __month(); out.deferQ = !!s.news333.dr.plan; studying = false; __month(); out.afterStudy = !!s.news333.dr.plan; studying333 = ks;
        // уехать: за границей служба не начинается
        fresh(); __room(); advanceMonth(); const P = s.news333.dr.plan;
        const w3 = __cap(() => openDecision24('draft333', 'x'), /Повестка/); const a = w3?.o?.find(o => /Уехать/.test(o.label)); if (a) a.fn(); __close();
        s.country = 'de'; const pay = pay333(P.t0); for (let i = 0; i < 4; i++) __month(); out.away = { pay, plan: !!s.news333.dr.plan, serve: !!s.news333.dr.serve, rec: s.log.some(e => e.title === 'Повестка не нужна') }; s.country = 'tr';
        // не призвали
        news333Draft.tr.sel = 0; fresh(); __room(); advanceMonth(); out.sel = { plan: !!s.news333.dr.plan, free: JSON.stringify(s.news333.dr.free), rec: s.log.some(e => e.title === 'Призыв прошёл мимо') };
        // девушке в Турции — ничего
        news333Draft.tr.sel = 1; fresh(); s.gender = 'f'; __room(); advanceMonth(); out.woman = !!s.news333.dr.plan; s.gender = 'm';
        return out;
      });
      check(!o.error && o.buy && Math.abs(o.buy.fee - o.buy.cost) < 1 && /buy/.test(o.buy.done), '6. Турция: «Заплатить вместо службы» — списано то, что на кнопке, служить не нужно', o.buy);
      check(o.defer && o.defer.dis === false && o.defer.defer && !o.defer.plan && !o.deferQ && o.afterStudy, '6. отсрочка учёбой: пока учитесь — не призывают, учёба кончилась — снова повестка', o);
      check(o.away && o.away.pay === 0 && !o.away.plan && !o.away.serve && o.away.rec, '6. уехали за границу до начала — служить не нужно, довольствия в прогнозе нет', o.away);
      check(o.sel && !o.sel.plan && /tr/.test(o.sel.free) && o.sel.rec, '6. не призвали (отбор) — запись, без повестки', o.sel);
      check(o.woman === false, '6. женщине, где призывают только мужчин, — ничего');
      check(!errors.length, '6. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }
    {
      const { pg, ctx, errors } = await page(browser, { country: 'mx', age: '17' });
      const o = await ev(pg, () => {
        const out = {}; news333Draft.mx.sel = 1; __adult(18); s.news333.young = true; s.news333.dr = {}; s.news333.mt = null; __job();
        __room(); advanceMonth(); const P = s.news333.dr.plan; out.part = P?.part;
        for (let i = 0; i < 4; i++) __month();
        out.serve = !!s.news333.dr.serve; out.leave = leaveNow302(s.clock.ticks); out.sched = schedule23().draft333; out.hero = heroAt278().at;
        return out;
      });
      check(!o.error && o.part === 4 && o.serve && o.leave === false && o.sched === 4 && o.hero !== 'service', '6. Мексика: служба по субботам — 4 ч в неделю, работа не на паузе', o);
      await ctx.close();
    }
    {
      const { pg, ctx } = await page(browser, { country: 'de', age: '17' });
      const o = await ev(pg, () => { __adult(18); s.news333.young = true; s.news333.dr = {}; for (let i = 0; i < 3; i++) __month(); return { plan: !!s.news333.dr.plan, elig: drEligible333() }; });
      check(!o.error && !o.plan && !o.elig, '6. где призыва нет (Германия 2022) — ничего', o);
      await ctx.close();
    }

    // ---------- 7. Китай ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', age: '17' });
      const o = await ev(pg, () => {
        const out = {}; __adult(30);
        const from = s.country; s.country = 'cn'; s.housing.country = 'cn'; s.housing.city = countries.cn.city;
        path16().residenceHistory.push({ country: 'cn', from: s.clock.ticks, basis: 'Переезд' }); try { recordResidence231(from); } catch (e) {}
        path16().permits.push({ country: 'cn', basis: 'work', work: true, study: true, expires: s.clock.ticks + 600 });
        __room(); advanceMonth();
        out.q = s.pending.some(q => q.type === 'cn333'); out.item = decisionItems24().some(i => i.ref?.kind === 'cn333');
        const w = __cap(() => openDecision24('cn333', 'x'), /Гражданство Китая/); out.w = w?.o?.map(o => o.label);
        const res = w?.o?.find(o => /вид[уе] на жительство/.test(o.label)); if (res) res.fn(); __close();
        out.reason = naturalizationQuote45().reasons.some(r => /вид на жительство/.test(r));
        const w2 = __cap(() => { const a = actionCatalog24().find(a => a.id === 'cn333'); a && a.fn(); }, /Гражданство Китая/);
        const cit = w2?.o?.find(o => /Готовиться/.test(o.label)); if (cit) cit.fn(); __close();
        out.reason2 = naturalizationQuote45().reasons.some(r => /вид на жительство/.test(r));
        out.recs = s.log.filter(e => /^Китай:/.test(e.title)).map(e => e.title);
        __month(); __month(); out.again = s.pending.some(q => q.type === 'cn333');
        out.noDecided = s.log.filter(e => /^Китай:/.test(e.title)).every(e => !/Вы решили/.test(e.text));
        // без ответа — «готовиться» (ничего не закрыто)
        s.news333.cn = null; s.pending = []; path16().residenceHistory.push({ country: 'cn', from: s.clock.ticks + 1, basis: 'Переезд' });
        for (let i = 0; i < 5; i++) __month(); out.late = s.news333.cn && s.news333.cn.pick; out.lateReason = naturalizationQuote45().reasons.some(r => /вид на жительство/.test(r));
        // старое сохранение: уже живёте в Китае — без окна
        delete s.news333; ensure333('open'); out.old = JSON.stringify(s.news333.cn); out.where = s.country; __month(); out.oldQ = s.pending.some(q => q.type === 'cn333');
        return out;
      });
      check(!o.error && o.q && o.item && o.w?.length >= 2, '7. Китай: при переезде — окно «Гражданство Китая» и пункт «Ожидают ответа»', o);
      check(o.reason && !o.reason2 && o.recs?.length === 2 && !o.again, '7. «Жить по виду на жительство» закрывает натурализацию, «Готовиться к гражданству» — нет; решить заново — «Найти действие»', o);
      check(o.noDecided && o.late === 'cit' && !o.lateReason, '7. без ответа — «готовиться» (натурализация не закрыта); в записях нет «Вы решили»', o);
      check(/"pick":"cit"/.test(o.old || '') && !o.oldQ, '7. старое сохранение: герой уже живёт в Китае — выбор без окна', o);
      check(!errors.length, '7. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 8. Старое сохранение и продолжение 274 ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'de', age: '30' });
      const o = await ev(pg, () => {
        const out = {};
        // «Старое сохранение» 2023 года: состояния 333 нет, открываем
        __adult(30); delete s.news333; s.year = 2023; genCache333 = { k: null, m: {} };
        ensure333('open');
        out.st = { pin: s.news333.pin, runs: JSON.stringify(s.news333.runs), young: s.news333.young };
        out.dual23 = citizenshipRules231.de.dual; s.year = 2024; out.dual24 = citizenshipRules231.de.dual; s.year = 2023;
        // будущее старого сохранения 2045: по зерну — только с 2046
        delete s.news333; s.year = 2045; ensure333('open'); out.runs45 = JSON.stringify(s.news333.runs);
        out.noRetro = (typeof countriesOf === "function" ? countriesOf() : Object.keys(countries)) /* 358: готовые страны */.every(cc => gen333(cc).every(e => e.ay >= 2046));
        const n0 = s.log.length; __month(); out.retro = s.log.slice(0, s.log.length - n0).filter(e => e.tag === 'Новости').length;
        // продолжение 274
        const R = s.people.find(p => p.alive && p.id !== 'player' && p.age < 18) || s.people.find(p => p.alive && p.id !== 'player');
        if (R && typeof transformLife274 === 'function') {
          const F = JSON.parse(JSON.stringify(s)); delete F.news333; F.age = R.age;
          s.news333.dr = { done: { how: 'served' } }; s.news333.cn = { k: 1, pick: 'res' };
          try { transformLife274(F, s, R); } catch (e) { out.tErr = String(e).slice(0, 200); }
          out.heir = F.news333 && { runs: JSON.stringify(F.news333.runs) === JSON.stringify(s.news333.runs), mode: F.news333.mode === s.news333.mode, dr: JSON.stringify(F.news333.dr), cn: F.news333.cn, young: F.news333.young === (R.age < 18) };
        }
        out.bad = __bad();
        return out;
      });
      check(!o.error && o.st?.pin === 2023 && o.st.runs === '[[2027,9999]]' && o.st.young === false, '8. старое сохранение: снимок при открытии (год открытия, будущее — по зерну), взрослому повестки нет', o.st);
      check(o.dual23 === true && o.dual24 === true, '8. двойное гражданство Германии у сохранения 2023 года задним числом не меняется (пин)', o);
      check(o.runs45 === '[[2046,9999]]' && o.noRetro && o.retro === 0, '8. сохранение 2045 года: будущее по зерну — с 2046, задним числом записей нет', o);
      check(o.heir && o.heir.runs && o.heir.mode && o.heir.dr === '{}' && o.heir.cn == null && o.heir.young, '9. продолжение 274: мир тот же, призыв и Китай — заново', o.heir || o.tErr);
      check(!o.bad?.length && !errors.length, '8–9. без нечисел и ошибок', [o.bad, errors.slice(0, 3)]);
      await ctx.close();
    }
    // ---------- 9. Мир — функция зерна s.inf294.seed (его считает 294 из личности героя, продолжение переносит) ----------
    {
      const a = await page(browser, { country: 'pl', seed: 1 });
      const b = await page(browser, { country: 'ru', seed: 2 });
      const wa = await ev(a.pg, () => ({ seed: s.inf294.seed, w: (typeof countriesOf === "function" ? countriesOf() : Object.keys(countries)) /* 358: готовые страны */.map(cc => gen333(cc).map(e => e.id).join(',')).join(';') }));
      const wb = await ev(b.pg, sd => { const k = s.inf294.seed; s.inf294.seed = sd; const w = (typeof countriesOf === "function" ? countriesOf() : Object.keys(countries)) /* 358: готовые страны */.map(cc => gen333(cc).map(e => e.id).join(',')).join(';'); s.inf294.seed = k; return { w, own: k }; }, wa.seed);
      check(wa.w && wa.w === wb.w && wa.seed !== wb.own, '2. мир — функция зерна s.inf294.seed (личность героя), не страны и не случайных чисел страницы', [String(wa.w).slice(0, 60), String(wb.w).slice(0, 60)]);
      await a.ctx.close(); await b.ctx.close();
    }
    // ---------- Под navigator.webdriver без __news333Def — «как в жизни», тихо (тесты прежних сборок) ----------
    {
      const { pg, ctx } = await page(browser, { country: 'de', age: '20', mode: '' });
      const o = await ev(pg, () => ({ mode: s.news333.mode, quiet: s.news333.quiet, gen: (typeof countriesOf === "function" ? countriesOf() : Object.keys(countries)) /* 358: готовые страны */.every(cc => !gen333(cc).length) }));
      check(!o.error && o.mode === 'life' && o.quiet === 1 && o.gen, '0. тесты прежних сборок: без window.__news333Def новая жизнь — «как в жизни», без записей и повесток', o);
      await ctx.close();
    }

    if (process.env.DOCS === '1' && !BASE) {
      const { pg, ctx } = await page(browser, { country: 'de' });
      const md = await ev(pg, () => {
        const L = ['# Сборка 333 «Новости страны» — тексты', '', 'Собрано из news333-data.js (`DOCS=1 node tools/verify333_news.js`). Разметка: {W} — «В России», {w} — «в России», {C} — город, {G} — «России», {D} — дата, {X}, {M}, {F}, {H} — числа и слова, [м|ж] — герой.', ''];
        const T = news333T, put = (k, v) => { if (Array.isArray(v)) L.push('- **' + k + '** — ' + v[0] + ': ' + v[1]); else if (v && typeof v === 'object') { for (const [a, b] of Object.entries(v)) put(k + '.' + a, b); } else L.push('- **' + k + '** — ' + v); };
        L.push('## Новости (заголовок: текст)', '');
        for (const k of ['marry', 'adopt', 'donor', 'poly', 'ivf', 'tob', 'retire', 'dual', 'week', 'draft', 'metro', 'plant', 'games', 'tourism', 'holiday', 'vote16', 'sugar', 'vape', 'champion', 'strike', 'recession', 'recovery', 'deval', 'when']) put(k, T[k]);
        L.push('', '## Настоящие события до 2026 (список; остальное — шаги таблиц законов)', '');
        for (const r of news333Real) L.push('- ' + r.y + ' · ' + (countries[r.cc]?.name || r.cc) + ' · ' + r.c + ' — **' + r.t + '**: ' + r.x);
        L.push('', '## Примеры прошлого из таблиц (Германия)', '');
        for (const e of real333('de')) { const [t, x] = full333(e); L.push('- ' + e.ey + ' — **' + t + '**: ' + x); }
        L.push('', '## Пример будущего по зерну (Германия, Польша, Южная Корея)', '');
        for (const cc of ['de', 'pl', 'kr']) for (const e of gen333(cc).slice(0, 6)) { const [t, x] = full333(e); L.push('- ' + countries[cc].name + ', ' + e.ay + ' — **' + t + '**: ' + x); }
        L.push('', '## Окно «Новости страны» и настройки', ''); put('win', T.win); put('set', T.set);
        L.push('', '## Призыв', ''); put('dr', T.dr);
        L.push('', '## Китай', ''); put('cn', T.cn);
        return L.join('\n') + '\n';
      });
      if (typeof md === 'string') { fs.mkdirSync(path.join(ROOT, 'docs/plans/news'), { recursive: true }); fs.writeFileSync(path.join(ROOT, 'docs/plans/news/texts-333.md'), md); note('docs/plans/news/texts-333.md записан'); }
      await ctx.close();
    }
  } finally { await browser.close(); }
  console.log(`\n${pass} ok, ${fail} fail`);
  process.exit(fail ? 1 : 0);
})();
