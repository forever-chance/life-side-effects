// Проверки сборки 410 «Родня на заработках» (ofw410-data.js, ofw410.js, ofw410-win.js).
//   node tools/verify410_ofw.js            — с индексом цен 294
//   INF=off node tools/verify410_ofw.js    — без индекса
//   BASE=1 — index.html без ofw410*.js: проверки нового поведения падают.
//   DOCS=1 — собрать docs/plans/ofw/texts-410.md из ofw410-data.js (и выйти).
// Игра раздаётся с диска, сервер не нужен; детерминизм — tools/det27567.js с зерном. ONLY=0,1… — разделы.
//  0. Подключение: порядок, офлайн-список, кэш, text_audit, классы записей и окна, без Math.random, lookbehind и верхних let/var.
//  1. Под webdriver без window.__ofw410On — s побайтово как без файлов 410 (Филиппины с рождения 30 мес., с 18 лет 36 мес.).
//  2. Доли: стенд share410 (ph 4–10% людей 25–45 лет на заработках, id, in, eg — меньше, ma и mx — 0); новая жизнь —
//     часть родни уже там, без записей.
//  3. Где сейчас: busy278 «работает в Дубае — …, вернётся …», встречи серые, «Общение · Имя» без поездки, карточка,
//     опека (careInterruption145 'work410'), помощники без уехавших, мысли 277.1 с кнопкой «Общение · Имя».
//  4. Деньги взрослого героя: партнёр на заработках — строка «Перевод из-за границы», monthlyBudget, прогноз = факт
//     (6 месяцев), деньги — из кошелька партнёра.
//  5. Герой-ребёнок: мама уезжает — ребёнок с папой (прежняя опека), перевод папе — и в прогнозе его денег
//     (parentCredit27563); второй родитель уезжает — к бабушке; мама вернулась — снова с мамой. Взять некому — не уезжает.
//  6. Сцены: каждое окно открывается через шлюз, подписи, шанс на кнопке = исход, деньги = кнопка, агентство — через 402.
//  7. Жизнь на Филиппинах с рождения до 30 лет (и взрослый с 18 до 45) с флагом — без ошибок и NaN, контракты бывают.
//  8. После проверки: договорённость о быте у партнёра за границей, взрослый у родителей (household27514), опекун-сестра,
//     заработок нового контракта по индексу 294.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');

if (process.env.DOCS === '1') {
  const vm = require('vm'), ctx = {}; vm.createContext(ctx);
  vm.runInContext(D('ofw410-data.js').replace(/const (\w+) =/g, 'this.$1 ='), ctx);
  const T = ctx.ofw410T, L = [];
  L.push('# 410 «Родня на заработках» — тексты', '', 'Копия для владелицы. Правьте ofw410-data.js, потом соберите заново: `DOCS=1 node tools/verify410_ofw.js`.', '',
    'Разметка: [м|ж] — герой; <м|ж> — человек на заработках; {м|ж} — тот, кто дома с героем. {N} — имя, {R}/{r}/{g} — роль («Мама», «мама», «мамы»), {L} — кем приходится, {K} — кто дома, {IN}/{FROM} — где работает и откуда, {JOB} — кем, {M} — срок контракта, {V} — отпуск, {X}/{H} — суммы, {P} — шанс, {A} — номер контракта, {Y} — сколько всего за границей.', '');
  L.push('## Записи «Истории»', '');
  for (const [k, v] of Object.entries(T.rec)) L.push('- **' + k + '**: ' + [].concat(v).join(' / '));
  L.push('', '## Опека', '');
  for (const [k, v] of Object.entries(T.care)) L.push('- **' + k + '**: ' + v);
  L.push('', '## Где сейчас и карточка', '', '- ' + T.where, '- ' + T.whereLeave, '- ' + T.placeLine, '- строка «Финансов»: ' + T.line + ' (' + T.lineNote + ')', '');
  L.push('## Окна', '');
  for (const [k, S] of Object.entries(T.sc)) {
    L.push('### ' + S.head + ' (' + k + ')', '');
    for (const t of [].concat(S.text)) L.push('> ' + t, '');
    for (const o of S.o) {
      L.push('- **' + o.l + '**' + (o.h ? ' — ' + o.h : ''));
      for (const x of ['out', 'yes', 'no']) if (o[x]) L.push('  - ' + (x === 'out' ? '' : x + ': ') + o[x]);
    }
    L.push('');
  }
  L.push('## Мысли 277.1', '');
  for (const [k, v] of Object.entries(T.th)) L.push('- **' + k + '**: ' + [].concat(v).join(' / '));
  L.push('');
  fs.mkdirSync(path.join(ROOT, 'docs/plans/ofw'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'docs/plans/ofw/texts-410.md'), L.join('\n'));
  console.log('docs/plans/ofw/texts-410.md');
  process.exit(0);
}

const { chromium } = require('playwright');
const det = require('./det27567.js');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = D('index.html');
const BASE = process.env.BASE === '1';
const NO410 = INDEX0.replace(/<script src="ofw410(-data|-win)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NO410 : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1600) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'ph', seed = 410, gender = 'f', on = true, index = INDEX, age = '0', keepSave = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { if (on) { window.__ofw410On = 1; window.__abroad402On = 1; } }, on);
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
  await pg.evaluate(([seed, country, gender, age, keepSave]) => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', age); set('gender', gender); set('name', ''); set('familyOrigin17', 'local');
    if (window.__detBirth) __detBirth(seed);
    start(); if (window.__detAfter) __detAfter();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
    if (!keepSave) window.save = function () { return true; }; if (!keepSave && typeof flushSave264 === 'function') window.flushSave264 = function () {};
    if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0;
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; } if (s.director277) { s.director277.y = null; s.director277.sk = []; s.director277.last = {}; s.director277.rep = {}; } };
    window.__month = (keep) => { if (!keep) __close(); s.clock.running = false; s.illness = null; __room(); advanceMonth(); if (!keep) s.pending = []; if ($('#modal').open) closeModal(); if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if (!keep) s.pending = []; if ($('#modal').open) closeModal(); } };
    window.__labels = () => [...document.querySelectorAll('#modal button')].filter(b => !b.closest('.modal-closebar38') && !b.classList.contains('close')).map(b => ((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim()));
    window.__btnOf = re => [...document.querySelectorAll('#modal button')].filter(b => !b.closest('.modal-closebar38') && !b.classList.contains('close') && !b.disabled).find(b => re.test((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim()));
    window.__modal = () => document.querySelector('#modal')?.innerText || '';
    window.__title = () => (document.querySelector('#modal')?.open ? (document.querySelector('#modal h2, #modal h3')?.textContent || '').trim() : '');
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
    window.__grow = (age) => { const d = age - s.age; s.age = age; s.birthYear = s.year - age; for (const p of s.people) { p.age += d; if (Number.isFinite(p.birthYear)) p.birthYear -= d; } s.health = 90; s.clock.fatigue = 10; };
    // Родственник для проверки: роль, пол, возраст; партнёр — с браком и общим жильём.
    window.__kin = (role, gender, age, extra = {}) => { const p = person(role, age, gender, s.country); p.id = 'k410-' + role + '-' + s.people.length; Object.assign(p, extra); s.people.push(p); try { enrichPerson(p); } catch (e) {} p.alive = true; p.bond = extra.bond ?? 70; p.privateCash = extra.cash ?? 0; return p; };
    // Контракт: сразу «за границей» (или 'wait' — уезжает в следующем месяце).
    window.__contract = (p, st = 'on', o = {}) => { const z = st410(); if (z.init == null) z.init = s.clock.ticks - 1; const T = s.clock.ticks; const c = create410(p, T, st); if (st === 'on') { c.t0 = T - 1; c.t1 = T + (o.left ?? 12); c.nAll = 1; c.ren = !!o.ren; c.vac = 2; c.fee = { amt: 0, by: 'self' }; } else prepare410(c, p, T); c.to = target410(c, p); Object.assign(c, o.c || {}); return c; };
    window.__scene = (k, p, extra = {}) => { s.pending = [{ type: 'ofw410', k, n: p ? p.id : null, t: s.clock.ticks, ...extra }]; __room(); resolvePending(); return __title(); };
  }, [seed, country, gender, age, keepSave]);
  return { pg, ctx, errors };
}

(async () => {
  console.log((BASE ? 'BASE: без ofw410*.js' : 'код: ofw410*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  if (want(0)) {
    const ORD = require('./order_check');
    const order = ORD.scripts(INDEX0);
    const d = order.indexOf('ofw410-data.js'), j = order.indexOf('ofw410.js'), h = order.indexOf('health409.js'), f90 = order.indexOf('fixes27590-data.js'), k = order.indexOf('forks306.js');
    const w = order.indexOf('ofw410-win.js'), g = order.indexOf('gate277b.js'), w90 = order.indexOf('nk390-win.js');
    check(BASE || d > h && j === d + 1 && f90 > j && k > j && ORD.tail(order, j, f90), '0. ofw410-data.js и ofw410.js — после health409.js, перед fixes27590*.js и forks306.js', order.slice(d - 2, j + 3));
    check(BASE || w > w90 && w < g, '0. ofw410-win.js — после nk390-win.js, до gate277b.js');
    const raw = D('offline-assets.json'), off = JSON.parse(raw);
    check(BASE || ['ofw410.js', 'ofw410-data.js', 'ofw410-win.js'].every(x => off.includes(x)) && JSON.stringify(off) === raw.trim() && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: три файла, одна строка, по порядку');
    check(BASE || /life-offline-317\.(23[8-9]|2[4-9]\d|[3-9]\d\d)/.test(D('offline-worker.js')), '0. имя кэша поднято (life-offline-317.238 или новее)');
    const ta = D('tools/text_audit.py');
    check(BASE || ['LIVE_DATA', 'MARKUP_FILES', 'ROLE_FILES'].every(n => new RegExp(n + " = \\{[^}]*'ofw410-data\\.js'").test(ta)), '0. ofw410-data.js — в LIVE_DATA, MARKUP_FILES и ROLE_FILES text_audit');
    check(BASE || /ofw410: 410/.test(D('tools/order_check.js')), '0. LATE.ofw410 = 410 в order_check.js');
    const src = BASE ? '' : D('ofw410.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
    const msrc = src.replace(/Math\.random\s*=\s*function/g, '');
    check(BASE || src && !/Math\.random\s*\(/.test(msrc) && !/\(\?<[!=]/.test(src) && !/\(\?<[!=]/.test(D('ofw410-data.js')) && !/\(\?<[!=]/.test(D('ofw410-win.js')), '0. новый код случайных чисел игры не бросает, без lookbehind');
    check(BASE || src && !/^(let|var) /m.test(src), '0. верхних let/var нет (проба 351 их не знает)');
    check(BASE || /delete F\.ofw410/.test(src) && /noTry351: true/.test(src), '0. продолжение 274 снимает s.ofw410; варианты — noTry351');
    const dd = D('director277-data.js');
    check(BASE || /pendingClass277\.ofw410='answer'/.test(dd) && /\['answer',\{fn:'ofw410'\}\]/.test(dd) && /\['must',\{fn:'ofw410m'\}\]/.test(dd) && /thought277\.own\.ofw410/.test(dd) && /freqTable277\.ofw410/.test(dd) && /personKey277=\/\^\(На заработках\|/.test(dd) && /director277-data\.js\?v=317\.(23[8-9]|2[4-9]\d|[3-9]\d\d)/.test(INDEX0), '0. классы окна, записей, мысли и частота — в director277-data.js (?v поднят)');
    check(BASE || /410 «Родня на заработках»/.test(D('CLAUDE.md').split('\n## ')[0]) && /Родня на заработках с 410/.test(D('CLAUDE.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-410.txt')) && fs.existsSync(path.join(ROOT, 'docs/plans/ofw/texts-410.md')), '0. CLAUDE.md (410 наверху и раздел), CHANGES-410.txt, docs/plans/ofw/texts-410.md');
    check(BASE || /verify410_ofw/.test(D('docs/handoff/release-suite.sh')), '0. тест — в release-suite.sh');
    const out = require('child_process').execSync('python3 tools/text_audit.py', { cwd: ROOT }).toString();
    check(BASE || !/ofw410/.test(out), '0. text_audit: ofw410 без замечаний', out.split('\n').filter(l => /ofw410/.test(l)).slice(0, 5));
    const pass0 = require('child_process').spawnSync('node', ['tools/country_passport.js', '--check'], { cwd: ROOT });
    check(pass0.status === 0, '0. country_passport --check — выход 0', String(pass0.stdout).slice(-400));
  }

  const browser = [1, 2, 3, 4, 5, 6, 7, 8].some(want) ? await chromium.launch() : null;
  try {
    if (want(1)) {
      const run = async (index, age) => {
        const { pg, ctx, errors } = await page(browser, { on: false, index, seed: 4101, country: 'ph', age });
        const r = await ev(pg, age => { delete s.savedAt; for (let i = 0; i < (age === '0' ? 30 : 36); i++) __month(); render(); try { financeMenu(); __close(); } catch (e) {} delete s.savedAt; return { snap: SNAP(), z: !!s.ofw410 }; }, age);
        await ctx.close(); return { r, errors };
      };
      for (const age of ['0', '18']) {
        const a = await run(INDEX0, age), b = await run(NO410, age);
        let dd = '';
        if (a.r && b.r && a.r.snap !== b.r.snap) { const { pg, ctx } = await page(browser, { on: false }); dd = await ev(pg, ([A, B]) => __diff(A, B), [a.r.snap, b.r.snap]); await ctx.close(); }
        check(!BASE && a.r && b.r && !a.r.error && a.r.snap === b.r.snap && a.r.z === false, '1. без window.__ofw410On: Филиппины ' + (age === '0' ? 'с рождения, 30 месяцев' : 'с 18 лет, 36 месяцев') + ' — s побайтово как без файлов 410', dd || a.r);
        check(a.errors.length === 0 && b.errors.length === 0, '1. ошибок страницы нет', [...a.errors, ...b.errors].slice(0, 3));
      }
    }

    if (want(2)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4102, age: '18' });
      const r = await ev(pg, () => {
        if (typeof share410 !== 'function') return { none: true };
        const out = {};
        for (const cc of ['ph', 'id', 'in', 'eg', 'ma', 'mx', 'ru']) out[cc] = +share410(cc, 3000).toFixed(4);
        // Новая жизнь: снимок первого месяца — часть родни уже на заработках, без записей.
        const log0 = s.log.length;
        __month();
        out.fresh = !!s.ofw410 && s.ofw410.init != null;
        out.seeded = Object.values(s.ofw410?.c || {}).filter(c => c.seed).length;
        out.recs = s.log.slice(0, s.log.length - log0).filter(e => /заработках/.test(e.title)).length;
        // Много жизней: доля родни 25–45 на заработках после засева (стенд в самой игре — по тем же формулам).
        let all = 0, ab = 0;
        for (let i = 0; i < 400; i++) {
          const keep = s.people; s.people = [];
          const kin = ['Брат', 'Сестра'].map((role, j) => __kin(role, j ? 'f' : 'm', 25 + (i * 7 + j * 5) % 21, { id: 'x' + i + j }));
          s.ofw410 = { v: 410, init: null, mt: null, c: {}, last: null, seen: {}, fresh: 1 };
          seed410(s.clock.ticks);
          for (const p of kin) { all++; if (abroad410(p)) ab++; }
          s.people = keep;
        }
        out.seedShare = +(ab / all).toFixed(3);
        return out;
      });
      check(!BASE && r && !r.none && !r.error && r.ph > .04 && r.ph < .11, '2. Филиппины: на заработках 4–11% людей 25–45 лет (стенд share410)', r);
      check(!BASE && r && r.id > .01 && r.id < r.ph && r.in > .002 && r.in < r.ph && r.eg > .01 && r.eg < .1, '2. Индонезия, Индия, Египет — меньше Филиппин, но не ноль', r);
      check(!BASE && r && r.ma === 0 && r.mx === 0 && r.ru === 0, '2. Марокко, Мексика (без контракта) и Россия — 0', r);
      check(!BASE && r && r.fresh && r.recs === 0 && r.seedShare > .02 && r.seedShare < .3, '2. новая жизнь: часть родни уже там (засев), записей нет', r);
      if (r && !r.error) console.log('      доли:', JSON.stringify({ ph: r.ph, id: r.id, in: r.in, eg: r.eg, seed: r.seedShare, seeded: r.seeded }));
      check(!errors.length, '2. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(3)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4103, age: '18', gender: 'm' });
      const r = await ev(pg, () => {
        if (typeof st410 !== 'function') return { none: true };
        const out = {};
        __month(); __grow(30);
        const sis = __kin('Сестра', 'f', 32, { bond: 75 });
        const c = __contract(sis, 'on', { left: 10, c: { d: 'ae', j: 'maid' } });
        out.busy = busy278(sis);
        out.until = where278(sis).until;
        out.meet = (meetingWhy53(sis, 'walk') || []).join(' · ');
        out.far = far27543(sis); out.trip = trip27543(sis);
        out.place = placeLine27543(sis);
        out.care = careInterruption145(sis);
        meetingsMenu53(sis.id); out.menu = __title(); out.menuLabels = __labels(); __close();
        const sec = personSections42(sis).find(x => x.title === 'На заработках');
        out.card = sec ? sec.rows.map(r => r.label + ': ' + r.value) : null;
        // Мысли 277.1: источник ofw410 с кнопкой «Общение · Имя».
        out.dbg = [thoughtCands410().length, B410.candidateList2771().length, candidateList2771().length, abroad410(sis), close410(sis), s.age];
        const cand = candidateList2771().filter(x => x.src === 'ofw410');
        out.th = cand.map(x => x.make().text);
        const cur = cand[0] ? { src: 'ofw410', pid: sis.id, ...cand[0].make() } : null;
        out.acts = cur ? acts2771(cur).map(a => a.label) : [];
        out.still = cur ? still2771(cur) : null;
        // Помощники: уехавшая сестра — не помощница в быту.
        out.helper = typeof elderHelpers58 === 'function' ? elderHelpers58({ id: 'zz', country: s.country, city18: sis.city18 }).includes(sis) : null;
        // Вернулась — снова дома.
        c.st = 'done'; c.end = s.clock.ticks;
        out.after = busy278(sis); out.careAfter = careInterruption145(sis); out.farAfter = far27543(sis);
        return out;
      });
      check(!BASE && r && !r.none && /работает в Дубае — домработница, вернётся в /.test(r.busy || ''), '3. busy278: «… работает в Дубае — домработница, вернётся в …»', r);
      check(!BASE && r && /работает в Дубае/.test(r.meet), '3. встречи с ней серые — причина where278', r && r.meet);
      check(!BASE && r && r.far === true && r.trip === null && /работает в Дубае/.test(r.place) && /^Общение/.test(r.menu) && !r.menuLabels.some(l => /Съездить/.test(l)), '3. «Общение · Имя»: написать, созвониться, без поездки в гости', r && [r.menu, r.menuLabels, r.place]);
      check(!BASE && r && Array.isArray(r.card) && r.card.some(x => /Где: В Дубае/.test(x)) && r.card.some(x => /Работа: Домработница/.test(x)), '3. карточка: раздел «На заработках»', r && r.card);
      check(!BASE && r && r.care === 'work410' && r.helper === false, '3. опека и помощь: careInterruption145 — work410, в помощниках её нет', r && [r.care, r.helper]);
      check(!BASE && r && r.th.length > 0 && r.acts.length === 1 && /^Общение · /.test(r.acts[0]) && r.still === true, '3. мысль 277.1 о ней, кнопка «Общение · Имя»', r && [r.th, r.acts, r.dbg]);
      check(!BASE && r && !r.after && r.careAfter == null && r.farAfter === false, '3. вернулась насовсем — снова дома', r && [r.after, r.careAfter]);
      check(!errors.length, '3. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(4)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4104, age: '18', gender: 'f' });
      const r = await ev(pg, () => {
        if (typeof st410 !== 'function') return { none: true };
        const out = { m: [] };
        __month(); __grow(30);
        const P = __kin('Партнер', 'm', 32, { bond: 80, cash: 20000, married: true, cohabit: true });
        s.cash = Math.max(s.cash, 200000);
        const c = __contract(P, 'wait', {});
        out.to0 = c.to;
        // Уехал в следующем месяце; дальше — 6 месяцев: прогноз месяца = факт и строка = пришедшее.
        __month(); __month();
        out.to = c.to; out.st = c.st; out.pay = c.pay; out.inc = c.inc;
        const lineAt = k => at27514(k, () => (lines27514().inc || []).find(x => x.id === 'ofw410')?.v || 0);
        out.plan = [1, 2, 3, 4, 5, 6].map(lineAt).map(Math.round);
        for (let k = 0; k < 6; k++) {
          const f = forecast27514(1)[0], mb = monthlyBudget(), line = lineAt(1), cash0 = P.privateCash, got0 = c.got || 0, hold = c.hold;
          __month();
          out.m.push({ fc: Math.round(f.cash), fact: Math.round(s.cash), line: Math.round(line), got: Math.round((c.got || 0) - got0), mb: Math.round(mb.ofw410 || 0), hold: Math.round(hold) });
        }
        // Деньги — из кошелька: отложенное в конце хода списано у партнёра ровно на сумму.
        const T = s.clock.ticks; c.holdT = T - 1; const before = P.privateCash; holds410(); out.held = [Math.round(before - P.privateCash), Math.round(c.hold * fxRate86(c.o, P.country))];
        out.mbQuiet = (() => { quiet282++; try { return monthlyBudget().ofw410 || 0; } finally { quiet282--; } })();
        out.bad = __bad();
        return out;
      });
      if (!r || r.error || r.none) check(false, '4. деньги', r);
      else {
        check(r.to === 'player' && r.st === 'on' && r.pay > 0, '4. партнёр уехал, переводы — вам', r);
        check(r.m.every(x => x.line > 0 && x.line === x.got && x.mb === x.line), '4. строка «Перевод из-за границы» = пришедшее = monthlyBudget', r.m);
        check(r.m.every(x => Math.abs(x.fc - x.fact) <= 1), '4. прогноз месяца = факт (6 месяцев)', r.m);
        check(r.plan.slice(0, 6).every((v, i) => v === r.m[i].got), '4. прогноз на полгода вперёд: строка каждого месяца = пришедшее', { plan: r.plan, got: r.m.map(x => x.got) });
        check(r.held[0] === r.held[1] && r.held[0] > 0, '4. перевод отложен из кошелька партнёра — ровно на сумму', r.held);
        check(r.mbQuiet === 0 && r.bad.length === 0, '4. банк (quiet282) переводы не видит; NaN нет', [r.mbQuiet, r.bad]);
      }
      check(!errors.length, '4. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(5)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4105, age: '0', gender: 'f' });
      const r = await ev(pg, () => {
        if (typeof st410 !== 'function') return { none: true };
        const out = {};
        __month(); __grow(8);
        const mom = s.people.find(p => p.role === 'Мать' && p.alive), dad = s.people.find(p => p.role === 'Отец' && p.alive);
        if (!mom || !dad) return { noParents: true };
        mom.age = 33; dad.age = 35;
        s.housing.mode = 'parents'; s.housing.occupant = mom.id; mom.country = dad.country = s.country; mom.city18 = dad.city18 = residenceCity();
        // Бабушек нет: оба родителя уехать не могут — тот, у кого ребёнок, без замены не уезжает.
        const grand = s.people.filter(p => ['Бабушка', 'Дедушка'].includes(p.role));
        for (const g of grand) g.bond = 10;
        out.goMom = goOk410(mom, s.clock.ticks + 1);
        const c = __contract(mom, 'wait', { c: { d: 'hk', j: 'maid' } });
        __month(); __month();
        out.care1 = { kind: s.family17?.care136?.kind, who: s.family17?.care136?.caregiverId === dad.id, tmp: s.family17?.temporaryCare144?.reason, occ: s.housing.occupant === dad.id };
        out.to = c.to === dad.id;
        out.goDad = goOk410(dad, s.clock.ticks + 1);
        // Перевод папе — в его деньгах и в прогнозе (parentCredit27563 на тике зачисления).
        const T = s.clock.ticks, inc = incoming410(dad, T + 1);
        const base = B410.parentCredit27563(dad, 1000);
        s.clock.ticks = T + 1; let wrapped; try { wrapped = parentCredit27563(dad, 1000); } finally { s.clock.ticks = T; }
        s.clock.ticks = T + 1; let base1; try { base1 = B410.parentCredit27563(dad, 1000); } finally { s.clock.ticks = T; }
        out.fc = [Math.round(inc), Math.round(wrapped - base1)]; void base;
        const got0 = c.got || 0, hold = c.hold;
        __month();
        out.credit = { hold: Math.round(hold), got: Math.round((c.got || 0) - got0) };
        // Бабушка рядом — тогда и папа может уехать.
        const gm = __kin('Бабушка', 'f', 62, { bond: 70 }); gm.city18 = residenceCity();
        out.goDad2 = goOk410(dad, s.clock.ticks + 1);
        // Мама вернулась насовсем: ребёнок снова с ней (возвращение — прежним путём опеки).
        c.ren = false; c.t1 = s.clock.ticks + 1;
        __month(); __month(); __month();
        out.care2 = { st: c.st, who: s.family17?.care136?.caregiverId === mom.id, tmp: !!s.family17?.temporaryCare144 };
        out.notes = (s.decisions || s.pending || []).length;
        out.recs = s.log.slice(0, 12).map(e => e.title).filter(t => /заработках|насовсем|Пока|Снова вместе/.test(t));
        out.bad = __bad();
        return out;
      });
      if (!r || r.error || r.none || r.noParents) check(false, '5. герой-ребёнок', r);
      else {
        check(r.goMom === true && r.care1.who && r.care1.kind === 'parent' && r.care1.tmp === 'work410', '5. мама уехала — ребёнок с папой (temporaryCare144, прежняя опека)', r.care1);
        check(r.to === true && r.fc[0] > 0 && r.fc[0] === r.fc[1], '5. перевод папе; в прогнозе его денег (parentCredit27563) — та же сумма', [r.to, r.fc]);
        check(r.credit.got === r.credit.hold && r.credit.got > 0, '5. в месяц перевода папа получил отложенное', r.credit);
        check(r.goDad === false && r.goDad2 === true, '5. папа без замены не уезжает; бабушка рядом — может', [r.goDad, r.goDad2]);
        check(r.care2.st === 'done' && r.care2.who && !r.care2.tmp, '5. мама вернулась насовсем — ребёнок снова с ней', r.care2);
        check(r.recs.some(t => /^На заработках/.test(t)) && r.recs.some(t => /^Дома насовсем/.test(t)), '5. записи: «На заработках · Имя», «Дома насовсем · Имя»', r.recs);
        check(r.bad.length === 0, '5. NaN нет', r.bad);
      }
      check(!errors.length, '5. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(8)) {
      // 8. После проверки: (а) партнёр с договорённостью о быте — за границей долю не платит, прогноз полгода = факт;
      // (б) взрослый у родителей, отец на заработках шлёт маме — household27514 видит перевод тем же порядком, что месяц;
      // (в) ребёнок живёт у сестры — сестра без замены не уезжает (приёмного опекуна нет); (г) новый контракт — заработок
      // по индексу 294 страны работы.
      for (const [d, j] of [['my', 'maid'], ['tw', 'maid'], ['ae', 'build']]) {
        const { pg, ctx, errors } = await page(browser, { seed: 4104, age: '18', gender: 'f' });
        const r = await ev(pg, ([d, j]) => {
          if (typeof st410 !== 'function') return { none: true };
          const out = {};
          __month(); __grow(30);
          const P = __kin('Партнер', 'm', 32, { bond: 80, cash: 0, married: true, cohabit: true });
          s.housing.mode = 'rent'; s.housing.occupant = null; s.housing.active = true; if (!districts[s.housing.area]) s.housing.area = 'center';
          s.cash = 5e6; P.occupation = 'Строитель'; P.city18 = residenceCity(); P.cohabit = true;
          family54().agreements[P.id] = { country: s.country, city: residenceCity(), share: .5, chores: .5, space: 'shared' };
          out.dealBefore = !!householdDeal54();
          if (!out.dealBefore) out.dbg = [currentPartner() === P, currentPartner()?.name, coupleLocal54(P), P.cohabit, JSON.stringify(family54().agreements[P.id]), residenceCity(), s.country, P.country, P.city18, s.age, P.age, P.alive];
          const c = __contract(P, 'wait', {});
          c.d = d; c.j = j; c.inc = income410('ph', d, j); c.pay = Math.round(c.inc * .55); wageMark410(c);
          __month(); __month();
          out.dealAbroad = !!householdDeal54(); out.to = c.to; out.coh = P.cohabit;
          const F = forecast27514(6).map(x => Math.round(x.cash)), facts = [];
          for (let k = 0; k < 6; k++) { __month(); facts.push(Math.round(s.cash)); }
          out.diff = F.map((v, i) => v - facts[i]);
          out.bad = __bad();
          return out;
        }, [d, j]);
        check(r && !r.none && !r.error && r.dealBefore && !r.dealAbroad && r.to === 'player' && r.diff.every(x => Math.abs(x) <= 1) && !r.bad.length, '8а. партнёр (' + d + ', ' + j + ') с договорённостью о быте: за границей долю не платит, прогноз полгода = факт', r);
        check(!errors.length, '8а. ошибок страницы нет', errors.slice(0, 3));
        await ctx.close();
      }
      {
        const { pg, ctx, errors } = await page(browser, { seed: 4111, age: '18', gender: 'f' });
        const r = await ev(pg, () => {
          if (typeof st410 !== 'function') return { none: true };
          const out = { m: [] };
          __month();
          const mom = s.people.find(p => p.role === 'Мать' && p.alive), dad = s.people.find(p => p.role === 'Отец' && p.alive);
          const deal = typeof parentLiving17 === 'function' ? parentLiving17() : null;
          if (!mom || !dad || !deal) return { skip: true, mom: !!mom, dad: !!dad, deal: !!deal };
          const home = s.people.find(p => p.id === deal.parentId), away = home === mom ? dad : mom;
          home.privateCash = 0; if (home.bio27) home.bio27.job = null; if (home.finance17) home.finance17.incomeRatio = 0;
          away.age = 40; s.job = null; s.cash = 5e6;
          const c = __contract(away, 'on', { left: 20, ren: false });
          out.to = c.to === home.id;
          __month();
          for (let k = 0; k < 6; k++) {
            const f = forecast27514(1)[0], mb = monthlyBudget(), c0 = s.cash;
            __month();
            out.m.push({ fc: Math.round(f.cash), fact: Math.round(s.cash), mbFree: Math.round(mb.free), delta: Math.round(s.cash - c0) });
          }
          return out;
        });
        if (r && r.skip) check(false, '8б. заготовка: взрослый у родителей', r);
        else check(r && !r.none && !r.error && r.to && r.m.every(x => Math.abs(x.fc - x.fact) <= 1 && Math.abs(x.mbFree - x.delta) <= 1), '8б. взрослый у родителей, отец шлёт маме: прогноз месяца и monthlyBudget = факт (household27514 с переводом)', r);
        check(!errors.length, '8б. ошибок страницы нет', errors.slice(0, 3));
        await ctx.close();
      }
      {
        const { pg, ctx, errors } = await page(browser, { seed: 4105, age: '0', gender: 'f' });
        const r = await ev(pg, () => {
          if (typeof st410 !== 'function') return { none: true };
          const out = {};
          __month(); __grow(8);
          for (const g of s.people.filter(p => ['Бабушка', 'Дедушка'].includes(p.role))) g.bond = 10;
          const mom = s.people.find(p => p.role === 'Мать' && p.alive), dad = s.people.find(p => p.role === 'Отец' && p.alive);
          const sis = __kin('Сестра', 'f', 24, { bond: 70 }); sis.city18 = residenceCity();
          // Родители оба на заработках, ребёнок у сестры (прежняя опека).
          for (const P of [mom, dad].filter(Boolean)) { P.age = 40; __contract(P, 'on', { left: 20 }); }
          placeChild140(sis, mom?.id || dad?.id, 'relative', 'work410');
          out.keeper = keeper410() === sis;
          out.goSis = goOk410(sis, s.clock.ticks + 1);
          const gm = __kin('Бабушка', 'f', 60, { bond: 70 }); gm.city18 = residenceCity();
          out.goSis2 = goOk410(sis, s.clock.ticks + 1);
          // (г) Новый контракт после отпуска: заработок — по индексу 294 страны работы.
          const bro = __kin('Брат', 'm', 30, { bond: 60 });
          const c = __contract(bro, 'on', { left: 0, ren: true, c: { d: 'ae', j: 'build' } });
          c.inc = 10000; c.pay = 5500; wageMark410(c); c.i0 = c.i0 / 1.1;
          c.st = 'leave'; c.v1 = s.clock.ticks + 1;
          __month();
          out.inc = c.inc; out.st = c.st; out.n = c.n;
          return out;
        });
        check(r && !r.none && !r.error && r.keeper && r.goSis === false && r.goSis2 === true, '8в. ребёнок у сестры: без замены сестра не уезжает, с бабушкой рядом — может', r);
        check(r && r.st === 'on' && r.n === 2 && Math.abs(r.inc / (10000 * 1.1) - 1) < .02, '8г. новый контракт после отпуска — заработок по индексу 294 страны работы', r);
        check(!errors.length, '8. ошибок страницы нет', errors.slice(0, 3));
        await ctx.close();
      }
    }

    if (want(6)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4106, age: '0', gender: 'm' });
      const r = await ev(pg, () => {
        if (typeof st410 !== 'function') return { none: true };
        const out = {};
        __month(); __grow(9);
        const mom = s.people.find(p => p.role === 'Мать' && p.alive) || __kin('Мать', 'f', 34);
        const cm = __contract(mom, 'on', { left: 6, ren: true, c: { d: 'ae', j: 'maid' } });
        for (const k of ['call', 'box']) { out[k] = { t: __scene(k, mom), l: __labels() }; const b = __btnOf(/./); if (b) b.click(); __close(); }
        // Выпускной.
        out.grad = { t: __scene('grad', mom, { ga: 12 }), l: __labels() }; __close();
        // Отпуск: «Попросить не уезжать · останется N%» — число = исход.
        cm.st = 'leave'; cm.t1 = s.clock.ticks; cm.v1 = s.clock.ticks + 2;
        const q = { type: 'ofw410', k: 'home', n: mom.id, t: s.clock.ticks, cn: cm.nAll };
        s.pending = [q]; __room(); resolvePending();
        out.home = { t: __title(), l: __labels() };
        const d = data410(q), o = ofw410T.sc.home.o.find(x => x.id === 'stay');
        out.odds = Math.round(odds410(q, d, o) * 100); out.yes = roll410(q, o) < odds410(q, d, o);
        out.lbl = (out.home.l.find(l => /останется/.test(l)) || '');
        const b = __btnOf(/Попросить не уезжать/); if (b) b.click();
        out.st = cm.st; __close();
        // Проводы.
        if (cm.st === 'leave') { out.bye = { t: __scene('bye', mom), l: __labels() }; __close(); }
        // Взрослый: партнёр хочет уехать, агентство, помощь, работа за границей.
        __grow(30);
        const P = __kin('Партнер', 'f', 31, { bond: 75, cash: 5000, married: true, cohabit: true });
        const cp = create410(P, s.clock.ticks, 'ask'); cp.askT = s.clock.ticks; renew410(cp, P, 1, s.clock.ticks + 1);
        const qp = { type: 'ofw410', k: 'pgo', n: P.id, t: s.clock.ticks };
        s.pending = [qp]; __room(); resolvePending();
        out.pgo = { t: __title(), l: __labels() };
        const op = ofw410T.sc.pgo.o.find(x => x.id === 'talk'), dp = data410(qp);
        out.pOdds = Math.round(odds410(qp, dp, op) * 100); out.pYes = roll410(qp, op) < odds410(qp, dp, op);
        const bp = __btnOf(/Отговорить/); if (bp) bp.click();
        out.pSt = cp.st; __close();
        // «Агентство · Имя»: деньги на оформление — кнопка = списание.
        const bro = __kin('Брат', 'm', 26, { bond: 70, cash: 0 });
        s.cash = Math.max(s.cash, 10 * c().cost);
        const cb = create410(bro, s.clock.ticks, 'wait'); prepare410(cb, bro, s.clock.ticks);
        out.ask = { by: cb.fee.by, q: s.pending.some(x => x.k === 'ask') };
        s.pending = s.pending.filter(x => x.k === 'ask'); __room(); resolvePending();
        out.askT = __title(); out.askL = __labels();
        const cash0 = s.cash, fee = cb.fee.amt * fxRate86(cb.o, s.country);
        const ba = __btnOf(/Дать всю сумму/); if (ba) ba.click();
        out.paid = [Math.round(cash0 - s.cash), Math.round(fee)]; out.debt = cb.dbt; __close();
        // «Помощь · Имя»: перевод вам по договорённости.
        const aunt = __kin('Сестра', 'f', 40, { bond: 70, cash: 1000 });
        const ca = __contract(aunt, 'on', { left: 12, c: { d: 'hk', j: 'maid' } });
        ca.to = null; s.job = null;
        out.help = { t: __scene('help', aunt), l: __labels() };
        const bh = __btnOf(/^Принять/); if (bh) bh.click(); __close();
        out.helpTo = ca.to;
        // «Работа за границей»: агентство — через 402.
        const apps0 = (path16().jobApplications || []).length;
        // Профессия последней работы (prof402): без неё агентству нечего предложить.
        const xp = path16(); xp.experience ??= {}; xp.experience.employment ??= [];
        for (const id of ['support', 'accountant', 'marketer', 'paralegal', 'tutor']) { xp.experience.employment.push({ profession: id, start: s.clock.ticks - 30, end: s.clock.ticks - 2 }); if (offerBase410()) break; xp.experience.employment.pop(); }
        s.cash = 1000; s.skill = 70; xp.languages ??= {}; xp.languages.en = 5;
        xp.experience.skills ??= {}; for (const f of ['computing', 'business', 'education', 'law']) xp.experience.skills[f] = 70;
        // Почему нет места (для отчёта): по каждой стране «куда» — try402.
        out.why402 = ofw410Country.ph.dest.filter(([d]) => ofw410Dest[d].cc).map(([d]) => { const E = ofw410Dest[d].cc; let v = null; try { v = calm282(() => try402(E, prof402(), 'dbg')); } catch (e) { return E + ':err'; } return E + ':' + (v ? 'ok' : '-'); }).join(' ');
        out.offer = { t: __scene('offer', null), l: __labels() };
        const bo = __btnOf(/Сходить в агентство/); if (bo) bo.click(); __close();
        out.apps = (path16().jobApplications || []).length - apps0;
        out.abroad402 = (path16().jobApplications || []).slice(-1)[0]?.abroad402 || 0;
        out.agRec = s.log.slice(0, 3).find(e => /^Агентство$/.test(e.title))?.text || '';
        out.hasProf = typeof prof402 === 'function' && !!prof402();
        out.bad = __bad();
        return out;
      });
      if (!r || r.error || r.none) check(false, '6. сцены', r);
      else {
        check(/^Видеозвонок · Мама$/.test(r.call.t) && r.call.l.length === 3 && /^Коробка из Дубая$/.test(r.box.t), '6. ребёнок: «Видеозвонок · Мама», «Коробка из Дубая»', [r.call, r.box]);
        check(/^Выпускной · Мама на экране$/.test(r.grad.t) && r.grad.l.length === 3, '6. «Выпускной · Мама на экране»', r.grad);
        check(/^Мама дома$/.test(r.home.t) && new RegExp('останется ' + r.odds + '%').test(r.lbl) && (r.yes ? r.st === 'done' : r.st === 'leave'), '6. отпуск: «Попросить не уезжать · останется N%» — число на кнопке = исход', { lbl: r.lbl, odds: r.odds, yes: r.yes, st: r.st });
        check(r.st === 'done' || /^Снова в аэропорт · Мама$/.test(r.bye?.t || ''), '6. проводы «Снова в аэропорт · Мама»', r.bye);
        check(/^Контракт · /.test(r.pgo.t) && r.pgo.l.some(l => new RegExp('Отговорить · останется ' + r.pOdds + '%').test(l)) && (r.pYes ? r.pSt === 'no' : r.pSt === 'wait'), '6. «Контракт · Имя»: «Отговорить · останется N%» = исход', { pgo: r.pgo, odds: r.pOdds, yes: r.pYes, st: r.pSt });
        check(r.ask.by === 'ask' && /^Агентство · /.test(r.askT) && r.paid[0] === r.paid[1] && r.paid[0] > 0 && r.debt === 0, '6. «Агентство · Имя»: «Дать всю сумму · N» — списание = кнопка, долга нет', r);
        check(/^Помощь · /.test(r.help.t) && r.helpTo === 'player', '6. «Помощь · Имя»: «Принять» — перевод вам', [r.help, r.helpTo]);
        check(r.hasProf && /^Работа за границей$/.test(r.offer.t) && (r.apps === 1 && r.abroad402 === 1 && /нашлось место/.test(r.agRec) || r.apps === 0 && /ничего нет/.test(r.agRec)), '6. «Работа за границей»: агентство — предложением 402 (место есть — заявка abroad402, нет — запись)', { offer: r.offer, apps: r.apps, a402: r.abroad402, rec: r.agRec, prof: r.hasProf });
        console.log('      агентство:', r.apps, r.agRec, r.why402);
        check(r.bad.length === 0, '6. NaN нет', r.bad);
      }
      check(!errors.length, '6. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(7)) {
      for (const [age, months, seed, boost] of [['0', 360, 4107, 1], ['18', 324, 4108, 1], ['0', 204, 4109, 12]]) {
        const { pg, ctx, errors } = await page(browser, { seed, age, gender: age === '0' ? 'f' : 'm' });
        const r = await ev(pg, ([months, boost]) => {
          // boost — годовой шанс уехать ×boost: окна приходят сами, через шлюз (проверка связки).
          if (boost > 1) for (const k of Object.keys(ofw410Country)) ofw410Country[k].start *= boost;
          const out = { started: 0, scenes: {}, recs: 0, err: null };
          const seen = new Set();
          for (let i = 0; i < months && !s.dead; i++) {
            __room();
            s.clock.running = false; advanceMonth();
            // Окна: отвечаем первой доступной кнопкой (как игрок); прочие — закрываем.
            for (let j = 0; j < 6 && ($('#modal').open || s.pending.length); j++) {
              if (!$('#modal').open && s.pending.length) { try { resolvePending(); } catch (e) { out.err = String(e.message); s.pending.shift(); } }
              const q = s.pending?.[0];
              if ($('#modal').open) {
                const t = __title();
                const mine = /^(Видеозвонок|Коробка|Выпускной|Снова в аэропорт|Контракт|Агентство|Помощь|Работа за границей)( |$)|дома$/.test(t);
                if (mine) { out.scenes[t.split(' · ')[0]] = (out.scenes[t.split(' · ')[0]] || 0) + 1; const b = __btnOf(/./); if (b) b.click(); else closeModal(); }
                else closeModal();
                if ($('#modal').open) closeModal();
              }
              if (q && s.pending[0] === q) s.pending.shift();
            }
            if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if ($('#modal').open) closeModal(); }
            for (const c of Object.values(s.ofw410?.c || {})) if (c.st !== 'ask' && c.first != null && !seen.has(c.id + '|' + c.first)) { seen.add(c.id + '|' + c.first); out.started++; }
          }
          out.recs = s.log.filter(e => /^(На заработках|В отпуске|Снова на заработках|Дома насовсем) · /.test(e.title)).length;
          out.age = s.age; out.dead = !!s.dead; out.bad = __bad(); out.err410 = window.__err410 || null;
          return out;
        }, [months, boost]);
        const what = boost > 1 ? 'с рождения до 17, шанс уехать ×' + boost : age === '0' ? 'с рождения до 30' : 'с 18 до 45';
        check(r && !r.error && !r.err410 && r.bad.length === 0, '7. Филиппины ' + what + ': без ошибок и NaN', r);
        if (boost > 1) check(r && r.started > 0 && Object.keys(r.scenes || {}).length > 0, '7. ' + what + ': контракты и окна приходят сами (через шлюз)', r && { started: r.started, scenes: r.scenes });
        console.log('     ', JSON.stringify(r && { started: r.started, recs: r.recs, scenes: r.scenes, age: r.age }));
        check(!errors.length, '7. ошибок страницы нет', errors.slice(0, 3));
        await ctx.close();
      }
    }
  } finally { if (browser) await browser.close(); }
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
