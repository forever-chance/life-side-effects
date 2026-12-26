// Проверки сборки 275.88 «Открытые отношения и многобрачие» (fixes27588-data.js, fixes27588.js, fixes27588-win.js).
//   node tools/verify27588_poly.js            — с индексом цен 294
//   INF=off node tools/verify27588_poly.js    — без индекса
//   BASE=1 — index.html без fixes27588*.js: проверки нового поведения падают.
//   DOCS=1 — только собрать docs/plans/polygamy/texts-polygamy.md из fixes27588-data.js (без браузера).
// Игра раздаётся с диска, сервер не нужен.
//  0. Подключение, офлайн-список, кэш, text_audit; без Math.random и lookbehind; классы — в director277-data.js;
//     закон по 25 странам.
//  1. Закон: где нельзя — серая кнопка «Второй брак · Имя» с причиной (Германия, героиня, Индия без мусульманского права).
//  2. Египет: окно, число на кнопке = исход; брак — вторая жена «Партнер» в браке, последней в s.people, currentPartner —
//     старшая жена; первая жена узнаёт (осталась или ушла — по броску); своя свадьба 275.80 для второй жены.
//  3. Встречи и близость со второй женой — как с партнёром, не «на стороне».
//  4. Содержание жены, которая живёт отдельно: строка «Финансов», monthlyBudget и списание — одно число (прогноз = факт).
//  5. Наследство: доля супруга и обязательная доля 275.82 — поровну между жёнами.
//  6. Марокко: согласие жены и суд — по порядку, число на кнопке = исход.
//  7. Открытые отношения: связь вне пары — не тайна (запись, без раскрытия), ревность по чертам, свои отношения
//     партнёра («метамур» с подписью в карточке), пересмотр договорённости окном (уговор 275.86 — число = исход),
//     «Вернуться к верности» заканчивает связи, дети и родители узнают.
//  8. Случайные числа игры не тратятся, отрисовка не пишет, NaN нет.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');

if (process.env.DOCS === '1') {
  const vm = require('vm'), ctx = {}; vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'fixes27588-data.js'), 'utf8') + ';this.T=T27588;this.L=polygamy27588;', ctx);
  const T = ctx.T, out = ['# 275.88 «Открытые отношения и многобрачие» — тексты', '',
    'Собрано из `fixes27588-data.js` (`DOCS=1 node tools/verify27588_poly.js`). Правятся в data-файле без кода.',
    'Разметка: [м|ж] — герой; <м|ж> — человек окна {N}; {м|ж} — второй человек {K}. {W} — «В Египте», {A} — имена, {M} — «до конца марта 2031», {D} — «с марта 2031», {X} {S} {Y} {Z} — числа.', '',
    '## Закон: второй брак при живом супруге (polygamy27588)', '',
    '| Страна | Порядок по годам | Жён | Кому | Уверенность | Заметка |', '|---|---|---|---|---|---|'];
  for (const [cc, r] of Object.entries(ctx.L)) out.push(`| ${cc} | ${r.s.length ? r.s.map(([y, v]) => y + ': ' + v).join('; ') : 'нельзя'} | ${r.max || '—'} | ${r.who || '—'} | ${r.c} | ${r.note || ''} |`);
  out.push('');
  const dump = (o, pre) => {
    for (const [k, v] of Object.entries(o)) {
      if (typeof v === 'string') out.push(`- **${pre}${k}**: ${v}`);
      else if (Array.isArray(v)) { out.push(`- **${pre}${k}**:`); for (const x of v) out.push(`  - ${x}`); }
      else if (v && typeof v === 'object') dump(v, pre + k + '.');
    }
  };
  for (const [k, v] of Object.entries(T)) { out.push('## ' + k, ''); if (typeof v === 'string') out.push(v); else dump(v, ''); out.push(''); }
  fs.mkdirSync(path.join(ROOT, 'docs/plans/polygamy'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'docs/plans/polygamy/texts-polygamy.md'), out.join('\n') + '\n');
  console.log('docs/plans/polygamy/texts-polygamy.md: ' + out.length + ' строк');
  process.exit(0);
}

const { chromium } = require('playwright');
const det = require('./det27567.js');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEX0.replace(/<script src="fixes27588(-data|-win)?\.js[^"]*"><\/script>/g, '') : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const note = t => console.log('     ' + t);
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));

async function page(browser, { country = 'de', seed = 27588, age = '18', gender = 'm', inf = process.env.INF || '' } = {}) {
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
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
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
    window.__grow = (to = 34) => { const d = to - s.age; s.age = to; s.birthYear = s.year - to; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d; ensureRelations(); };
    window.__person = (role, bond = 60, age = s.age, gender) => { const p = person(role, age, gender, s.country); p.city18 = residenceCity(); s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = bond; p.age = age; p.alive = true; if (gender) p.gender = gender; if (p.inner) { p.inner.trust = 60; p.inner.strain = 5; } return p; };
    window.__adult = (o = {}) => {
      __grow(o.age || 34);
      s.job = generateJob(); s.job.salary = Math.round(c().wage * 1.5);
      s.cash = c().cost * 6;
      try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {}
      __close();
      s.cash = c().cost * 3; s.pending = []; s.clock.running = false; s.illness = null;
      s.workHours = 40; s.hoursJob = s.job.title;
      if (s.character43) s.character43.ids = [];
      return s.job;
    };
    window.__labels = () => [...document.querySelectorAll('#modal button')].filter(b => !b.closest('.modal-closebar38')).map(b => ((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim()));
    window.__click = re => { const b = [...document.querySelectorAll('#modal button')].find(b => re.test((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim())); if (!b) return false; b.click(); return true; };
    window.__btn = re => { const b = [...document.querySelectorAll('#modal button')].find(b => re.test((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim())); return b ? { t: b.textContent, d: !!b.disabled } : null; };
    window.__modal = () => document.querySelector('#modal')?.innerText || '';
    window.win = () => ({ title: document.querySelector('#modal')?.open ? document.querySelector('#modal h2')?.textContent || '' : '', text: __modal(), labels: __labels() });
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = () => { n++; return R(); }; return () => { Math.random = R; return n; }; };
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
    window.mk = (role, bond, o = {}) => { const p = __person(role, bond, o.age ?? 32, o.g || 'f'); p.orientation = 'hetero'; p.country = s.country; p.city18 = residenceCity(); if (o.trust != null) p.inner.trust = o.trust; if (o.strain != null) p.inner.strain = o.strain; if (o.aff != null) p.inner.affection = o.aff; p.character43 = p.character43 || {}; p.character43.ids = o.traits || []; p.lastBond = p.bond; return p; };
    window.mon = () => { __close(); s.clock.running = false; s.illness = null; __room(); advanceMonth(); const got = (s.pending || []).map(q => q.type + ':' + (q.id || '') + ':' + (q.topic || '')); s.pending = []; if ($('#modal').open) closeModal(); if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); } return got; };
    window.openQ = q => { s.pending.unshift(q); resolvePending(); };
    window.onlyP = P => { for (const q of s.people) if (q.role === 'Партнер' && q !== P) q.alive = false; };
    window.H87 = k => h2752('27587|' + k);
    window.plan = (p, kind) => { const R = Math.random; Math.random = () => 0; try { planMeeting53(p.id, kind); } finally { Math.random = R; } __close(); return s.clock.tasks.find(t => t.kind === 'meeting53' && t.person53 === p.id && !['completed', 'cancelled'].includes(t.state)) || null; };
    window.meetT = (p, kind) => { p.meetingAfter53 = 0; const t = task16('meeting53', meetingKinds53[kind].name + ' · ' + p.name, 1, { person53: p.id, meeting53: kind, home53: s.country, city53: residenceCity(), startCostRatio: 0 }, 2); t.progress = t.duration; finishTask(t); __close(); return t.state === 'completed'; };
    window.finT = t => { for (let i = 0; i < 4 && t && t.state !== 'completed'; i++) mon(); return t && t.state === 'completed'; };
  }, [seed, country, age, gender]);
  return { pg, ctx, errors };
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без fixes27588*.js' : 'код: fixes27588*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 0. Подключение ----------
    {
      const ORD = require('./order_check');
      const order = ORD.scripts(INDEX0);
      const d = order.indexOf('fixes27588-data.js'), j = order.indexOf('fixes27588.js'), k = order.indexOf('forks306.js'), p87 = order.indexOf('fixes27587.js');
      const w = order.indexOf('fixes27588-win.js'), g = order.indexOf('gate277b.js');
      check(BASE || d > p87 && j === d + 1 && k > j && ORD.tail(order, j, k), '0. fixes27588-data.js и fixes27588.js — после fixes27587*.js, перед forks306.js', order.slice(Math.max(0, d - 2), k + 2));
      check(BASE || w > 0 && w < g && w > order.indexOf('fixes27587-win.js'), '0. fixes27588-win.js — до gate277b.js', { w, g });
      const off = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'));
      check(BASE || ['fixes27588.js', 'fixes27588-data.js', 'fixes27588-win.js'].every(f => off.includes(f)) && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: три файла, по алфавиту');
      check(BASE || /life-offline-(317\.(5[8-9]|[6-9]\d|1\d\d|[2-9]\d\d)|31[89]|3[2-9]\d)/.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')), '0. имя кэша поднято (317.58 или новее)');
      check(BASE || require('./lib/ver454').dv(INDEX0, 58), '0. director277-data.js — ?v 317.58 или новее');
      const ta = fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8');
      check(BASE || /LIVE_DATA = \{[^}]*'fixes27588-data\.js'/.test(ta) && /MARKUP_FILES = \{[^}]*'fixes27588-data\.js'/.test(ta), '0. fixes27588-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
      const src = BASE ? '' : ['fixes27588.js', 'fixes27588-win.js'].map(f => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('\n').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random\s*\(/.test(src) && !/\(\?<[!=]/.test(src), '0. новый код случайных чисел игры не тратит, без lookbehind');
      check(BASE || /fixes27588/.test(fs.readFileSync(path.join(ROOT, 'docs/CLAUDE-full.md'), 'utf8')) && /275\.88/.test(fs.readFileSync(path.join(ROOT, 'CHANGES-275.txt'), 'utf8')) && /verify27588_poly/.test(fs.readFileSync(path.join(ROOT, 'docs/handoff/release-suite.sh'), 'utf8')), '0. CLAUDE.md, CHANGES-275.txt, release-suite.sh');
      check(BASE || fs.existsSync(path.join(ROOT, 'docs/plans/polygamy/texts-polygamy.md')), '0. тексты для владелицы — docs/plans/polygamy/texts-polygamy.md');
      const dd = fs.readFileSync(path.join(ROOT, 'director277-data.js'), 'utf8');
      check(BASE || /rev27588:'answer'/.test(dd) && /open88:\{tempo:true/.test(dd) && /Второй брак\|Жена ушла/.test(dd) && /Отношения вне пары\|/.test(dd), '0. классы окна, записей и частота — строками в director277-data.js');
      if (!BASE) {
        const vm = require('vm'), cx = {}; vm.createContext(cx);
        vm.runInContext(fs.readFileSync(path.join(ROOT, 'fixes27588-data.js'), 'utf8') + ';this.L=polygamy27588;', cx);
        vm.runInContext(fs.readFileSync(path.join(ROOT, 'fixes27580-data.js'), 'utf8') + ';this.M=marriageLaw27580;', cx);
        const a = Object.keys(cx.L).sort(), b = Object.keys(cx.M).sort();
        check(a.length >= require("./lib/countries").ALL.length /* 358: и заводимые (kz); 365: все готовые страны есть, новые (заводимые) — по мере данных */ && JSON.stringify(a) === JSON.stringify(b), '0. закон о втором браке — на все 25 стран', a);
        const allowed = a.filter(k => cx.L[k].s.length);
        check(JSON.stringify(allowed) === JSON.stringify(['ae', 'eg', 'id', 'in', 'ke', 'ma', 'ng', 'ph', 'za']) /* 569 по проверке: и Нигерия (исламское право брака на севере — семьи хауса); 397: и Филиппины (Кодекс мусульманского личного права 1977 — только «моро»); 388: и ОАЭ (384, закон о личном статусе 2005); 372: и Кения (Marriage Act 2014 — обычный и мусульманский брак, 366) */, '0. второй брак законен только в ae, eg, id, in, ke, ma, ng, ph, za', allowed);
        check(a.every(k => /^[ABC]$/.test(cx.L[k].c)), '0. уверенность у каждой строки');
      }
    }

    // ---------- 1. Где нельзя — серая кнопка с причиной ----------
    {
      const { pg, errors } = await page(browser, { country: 'de' });
      const r = await ev(pg, () => {
        const out = {};
        __adult({ age: 34 });
        s.orientation = 'hetero';
        for (const q of s.people) if (q.role === 'Партнер') q.alive = false;
        const W = mk('Партнер', 70, { trust: 70, aff: 70, g: 'f' }); W.married = true; W.partnerSince = s.year - 3; W.cohabit = true;
        const K = mk('Друг', 70, { trust: 60, aff: 75, g: 'f' }); K.inner.desire = 80;
        ensureRelations();
        out.noLink = (() => { __close(); personDetail(K.id); const b = document.querySelector('#modal [data-k27588="poly"]'); __close(); return !!b; })();
        saveSideRelationships63([...activeSideRelationships63(), { partnerId: W.id, otherId: K.id, startedTick: s.clock.ticks, discovered: false }]);
        const card = id => { __close(); personDetail(id); const b = document.querySelector('#modal [data-k27588="poly"]'); const o = { has: !!b, dis: !!b?.disabled, text: b?.textContent || '' }; __close(); return o; };
        out.de = card(K.id);
        const F = mk('Друг', 40, { trust: 50, aff: 30, g: 'f' }); F.inner.desire = 10;
        out.far = card(F.id);
        s.gender = 'f'; W.gender = 'm'; K.gender = 'm';
        out.fem = card(K.id);
        s.gender = 'm'; W.gender = 'f'; K.gender = 'f';
        if (window.meta27588) {
          const c0 = s.country, sn = s.surname;
          s.country = 'in'; s.surname = 'Шарма'; out.in1 = meta27588.law(); s.surname = 'Сайед'; out.in2 = meta27588.law();
          s.country = c0; s.surname = sn;
        }
        out.bad = __bad();
        return out;
      });
      if (r.error) check(false, 'сценарий 1 без ошибок', r.error);
      else {
        note('1. ' + JSON.stringify(r));
        if (!BASE) {
          check(r.de.has && r.de.dis && /Германии.*запрещён/.test(r.de.text), '1. Германия: «Второй брак · Имя» серая, причина — закон', r.de);
          check(!r.far.has, '1. кнопки нет у человека, с которым ничего не связывает', r.far);
          check(!r.noLink, '1. где нельзя — без вашей связи вне пары кнопки нет (не у каждой близкой подруги)');
          check(r.fem.has && r.fem.dis && /двух мужей/.test(r.fem.text), '1. героиня: серая, многомужества нет нигде', r.fem);
          check(/мусульманскому/.test(r.in1) && r.in2 === '', '1. Индия: только по мусульманскому личному праву (по фамилии)', { a: r.in1, b: r.in2 });
        } else check(!r.de.has, 'BASE: кнопки «Второй брак» нет', r.de);
        check(r.bad.length === 0, '8. NaN нет (1)', r.bad);
      }
      check(errors.length === 0, 'ошибок страницы нет (1)', errors.slice(0, 5));
      await pg.context().close();
    }

    // ---------- 2–5. Египет: второй брак ----------
    {
      const { pg, errors } = await page(browser, { country: 'eg', seed: 275881 });
      const r = await ev(pg, () => {
        const out = {};
        __adult({ age: 34 });
        s.orientation = 'hetero';
        for (const q of s.people) if (q.role === 'Партнер') q.alive = false;
        const W = mk('Партнер', 70, { trust: 85, aff: 80, strain: 0, g: 'f' }); W.married = true; W.partnerSince = s.year - 5; W.cohabit = true;
        const K = mk('Друг', 75, { trust: 85, aff: 95, strain: 0, g: 'f' }); K.inner.desire = 95;
        // Человек раньше жены в списке людей: после брака currentPartner — всё равно жена.
        s.people.splice(s.people.indexOf(K), 1); s.people.unshift(K);
        ensureRelations();
        if (!window.meta27588) return { base: true };
        __close(); personDetail(K.id);
        const b = document.querySelector('#modal [data-k27588="poly"]'); out.btn = { has: !!b, dis: !!b?.disabled };
        __close();
        polyMenu27588(K.id);
        out.w = win();
        out.ask = __btn(/^Сделать предложение · /);
        const pr = meta27588.bride(K), roll = h2752('27588|bride|' + K.id + '|0');
        out.pr = pr; out.roll = roll;
        const rr = __rand(); __click(/^Сделать предложение · /); out.rand = rr();
        out.click = { married: !!K.married, role: K.role };
        __close();
        if (!K.married) marry27588(K, '');
        out.k = { role: K.role, married: K.married, n: K.wife27588?.n, last: s.people[s.people.length - 1] === K, nW: W.wife27588?.n };
        out.wRole = W.role;
        out.recs = s.log.slice(0, 8).map(e => e.title);
        if (W.role !== 'Партнер') { W.role = 'Партнер'; W.married = true; W.divorced = false; W.cohabit = true; delete W.wife27588.end; s.housing.occupant = s.housing.occupant || null; }
        out.cp = currentPartner()?.id === W.id;
        s.people.splice(s.people.indexOf(K), 1); s.people.unshift(K);
        out.cp2 = currentPartner()?.id === W.id;
        out.wed = { pid: s.wed27580?.pid === K.id, open: wedOpen27580()?.id === K.id };
        // финал 309
        try { const H = JSON.parse(JSON.stringify(s)); H.dead = true; const d = finaleData309(H, H); out.fact = (d?.facts || []).filter(f => f.k === 'poly27588').map(f => f.text); } catch (e) { out.fact = String(e); }
        // ---- 3. Встречи и близость со второй женой ----
        out.why = meetingWhy53(K, 'benefits');
        K.meetingAfter53 = 0;
        const okm = meetT(K, 'benefits');
        out.meet = { ok: okm, fl: (s.secret27585?.fl || []).filter(f => f.id === K.id).map(f => f.pid), sec: secrets85(W).length };
        // ---- 4. Содержание ----
        K.cohabit = false; if (s.housing.occupant === K.id) s.housing.occupant = null;
        s.cash = c().cost * 3;
        const L = lines27514();
        out.line = (L.out || []).find(x => x.id === 'poly27588:' + K.id) || null;
        out.exp = Math.round(c().cost / 12 * cfg27588.poly.maint);
        // Содержание — обязательный расход: образ жизни 282 видит его и тратит меньше, monthlyBudget = расход − разница образа жизни.
        const b1 = monthlyBudget(); const m0 = cfg27588.poly.maint; cfg27588.poly.maint = 0; const b2 = monthlyBudget(); cfg27588.poly.maint = m0;
        out.mb = Math.round(((b1.cost - b2.cost) + ((b2.lifestyle282 || 0) - (b1.lifestyle282 || 0))) * 100) / 100;
        const v1 = at27514(1, () => meta27588.maint(K));
        out.v1 = v1;
        // ---- 5. Наследство ----
        const H = heirs58('player');
        out.heirs = H.filter(x => [W.id, K.id].includes(x.person)).map(x => Math.round(x.share * 1000) / 1000);
        const F = forcedRows27582('eg');
        out.forced = F.filter(x => [W.id, K.id].includes(x.person)).map(x => Math.round(x.req * 1000) / 1000);
        render(); const A = SNAP(); render(); out.render = SNAP() === A;
        const pc0 = K.privateCash || 0;
        mon();
        out.paid = { t: s.poly27588?.paid, tick: s.clock.ticks, last: s.poly27588?.last };
        out.bad = __bad();
        return out;
      });
      if (r.error) check(false, 'сценарий 2–5 без ошибок', r.error);
      else if (r.base) check(BASE, 'BASE: второго брака нет');
      else {
        note('2. ' + JSON.stringify({ btn: r.btn, ask: r.ask, pr: r.pr, roll: r.roll, click: r.click, k: r.k, wRole: r.wRole, recs: r.recs, wed: r.wed }));
        note('3–5. ' + JSON.stringify({ why: r.why, meet: r.meet, line: r.line, exp: r.exp, mb: r.mb, v1: r.v1, heirs: r.heirs, forced: r.forced, paid: r.paid }));
        check(r.btn.has && !r.btn.dis, '2. Египет: «Второй брак · Имя» в карточке — доступна', r.btn);
        check(/^Второй брак · /.test(r.w.title) && r.ask && !r.ask.d && r.ask.t.includes('«да» — ' + Math.round(r.pr * 100) + '%'), '2. окно: «Сделать предложение» — число на кнопке', r.w);
        check(r.click.married === (r.roll < r.pr), '2. исход = бросок (h2752)', { pr: r.pr, roll: r.roll, c: r.click });
        check(r.rand === 0, '8. окно второго брака не тратит случайных чисел игры', r.rand);
        check(r.k.role === 'Партнер' && r.k.married && r.k.n === 2 && r.k.nW === 1 && r.k.last, '2. вторая жена: «Партнер» в браке, номер 2, последней в списке людей', r.k);
        check(r.recs.some(t => /^Второй брак · /.test(t)) && r.recs.some(t => /^(Жена знает|Жена ушла) · /.test(t)), '2. записи «Второй брак» и реакция первой жены', r.recs);
        check(r.cp && r.cp2, '2. currentPartner — старшая жена, где бы ни стояла вторая', { a: r.cp, b: r.cp2 });
        check(r.wed.pid && r.wed.open, '2. своя свадьба 275.80 — и для второй жены', r.wed);
        check(Array.isArray(r.fact) && r.fact.length === 1 && /двух женщинах одновременно/.test(r.fact[0]), '2. финал 309: «женаты на двух женщинах одновременно»', r.fact);
        check(Array.isArray(r.why) && !r.why.some(x => /не подходит/.test(x)), '3. встречи со второй женой — как с партнёром', r.why);
        check(r.meet.ok && r.meet.fl.every(x => x == null) && r.meet.sec === 0, '3. близость со второй женой — не «на стороне»', r.meet);
        check(r.line && r.line.v === r.exp && r.exp > 0, '4. строка «Содержание · Имя» в «Финансах»', { l: r.line, e: r.exp });
        check(Math.abs(r.mb - r.exp) < 1, '4. monthlyBudget видит содержание', { mb: r.mb, e: r.exp });
        check(r.paid.t != null && Math.abs((r.paid.last || 0) - r.v1) < 1, '4. списание после месяца = строка прогноза (прогноз = факт)', { p: r.paid, v1: r.v1 });
        check(r.heirs.length === 2 && Math.abs(r.heirs[0] - r.heirs[1]) < 1e-3, '5. наследство: доля супруга — поровну между жёнами', r.heirs);
        check(r.forced.length === 2 && Math.abs(r.forced[0] - r.forced[1]) < 1e-3 && r.forced[0] > 0, '5. обязательная доля 275.82 — поровну между жёнами', r.forced);
        check(r.render, '8. отрисовка не пишет (2)');
        check(r.bad.length === 0, '8. NaN нет (2–5)', r.bad);
      }
      check(errors.length === 0, 'ошибок страницы нет (2–5)', errors.slice(0, 5));
      await pg.context().close();
    }

    // ---------- 6. Марокко: согласие и суд ----------
    {
      const { pg, errors } = await page(browser, { country: 'ma', seed: 275882 });
      const r = await ev(pg, () => {
        const out = {};
        __adult({ age: 36 });
        s.orientation = 'hetero';
        for (const q of s.people) if (q.role === 'Партнер') q.alive = false;
        const W = mk('Партнер', 70, { trust: 80, aff: 80, strain: 0, g: 'f' }); W.married = true; W.partnerSince = s.year - 6; W.cohabit = true;
        const K = mk('Друг', 75, { trust: 80, aff: 90, g: 'f' }); K.inner.desire = 90;
        ensureRelations();
        if (!window.meta27588) return { base: true };
        out.law = poly27588('ma', s.year);
        __close(); polyMenu27588(K.id);
        out.w1 = win();
        out.ask1 = __btn(/^Сделать предложение · /);
        out.court1 = __btn(/^Подать в суд · /);
        const pc = meta27588.consent(W), rc = h2752('27588|cons|' + W.id + '|' + K.id + '|0');
        const r1 = __rand(); __click(/^Спросить согласия · /); out.rand1 = r1();
        out.cons = { pc, rc, ans: s.poly27588?.cons?.[W.id]?.ans };
        __close();
        // согласие есть — дальше суд
        s.poly27588.cons[W.id] = { ans: 'yes', t: s.clock.ticks, until: s.clock.ticks + 24, for: K.id };
        // денег — полгода содержания и половина пошлины: после пошлины шанс был бы ниже (на кнопке — до неё)
        s.cash = Math.round(c().cost / 12 * cfg27588.poly.maint) * cfg27588.poly.court.cash + Math.round(c().cost * cfg27588.poly.court.fee / 2);
        polyMenu27588(K.id);
        out.court2 = __btn(/^Подать в суд · /);
        out.ask2 = __btn(/^Сделать предложение · /);
        const cash0 = s.cash, pcr = meta27588.court(), rcr = h2752('27588|court|' + K.id + '|0');
        const r2 = __rand(); __click(/^Подать в суд · /); out.rand2 = r2();
        out.court = { pcr, rcr, ok: s.poly27588.court?.ok, paid: Math.round(cash0 - s.cash), after: meta27588.court(), btn: out.court2 };
        out.fee = Math.round(c().cost * cfg27588.poly.court.fee);
        __close();
        out.bad = __bad();
        return out;
      });
      if (r.error) check(false, 'сценарий 6 без ошибок', r.error);
      else if (r.base) check(BASE, 'BASE: второго брака нет (6)');
      else {
        note('6. ' + JSON.stringify({ law: r.law, ask1: r.ask1, court1: r.court1, cons: r.cons, court2: r.court2, court: r.court, fee: r.fee }));
        check(r.law.need === 'court+consent', '6. Марокко: суд и согласие жены', r.law);
        check(r.ask1 && r.ask1.d && r.court1 && r.court1.d && r.w1.labels.some(l => /^Спросить согласия · /.test(l)), '6. сначала — согласие жены: суд и предложение серые', r.w1);
        check(r.cons.ans === (r.cons.rc < r.cons.pc ? 'yes' : 'no'), '6. согласие: исход = бросок', r.cons);
        check(r.court2 && !r.court2.d && r.ask2 && r.ask2.d, '6. согласие есть — суд доступен, предложение ждёт суда', { c: r.court2, a: r.ask2 });
        check(!!r.court.ok === (r.court.rcr < r.court.pcr) && r.court.paid === r.fee, '6. суд: пошлина списана, исход = бросок', { c: r.court, f: r.fee });
        check(r.court.after < r.court.pcr && r.court2.t.includes('суд разрешит — ' + Math.round(r.court.pcr * 100) + '%'), '6. шанс суда — до пошлины: на кнопке то, что бросают', r.court);
        check(r.rand1 === 0 && r.rand2 === 0, '8. согласие и суд не тратят случайных чисел игры', { a: r.rand1, b: r.rand2 });
        check(r.bad.length === 0, '8. NaN нет (6)', r.bad);
      }
      check(errors.length === 0, 'ошибок страницы нет (6)', errors.slice(0, 5));
      await pg.context().close();
    }

    // ---------- 7. Открытые отношения ----------
    {
      const { pg, errors } = await page(browser, { country: 'de', seed: 275883 });
      const r = await ev(pg, () => {
        const out = {};
        __adult({ age: 40 });
        s.orientation = 'hetero';
        for (const q of s.people) if (q.role === 'Партнер') q.alive = false;
        const P = mk('Партнер', 70, { trust: 75, aff: 75, strain: 5, g: 'f', age: 40, traits: ['trait-15'] }); P.cohabit = true; P.partnerSince = s.year - 6;
        const kid = mk('Ребенок', 60, { age: 14, g: 'm' }); kid.birth49 = { method: 'birth', parents: ['player', P.id] }; kid.bio27 = { parents: ['player', P.id] };
        let mom = s.people.find(p => p.role === 'Мать' && p.alive); if (mom) mom.country = s.country;
        ensureRelations();
        P.pact27585 = { k: 'open', t: s.clock.ticks - 2, by: 'player' };
        const L = mk('Друг', 65, { trust: 60, aff: 70, g: 'f', age: 38 }); L.inner.desire = 80;
        // Свидания и взаимная симпатия для связи — правила romance63, здесь не проверяются.
        const R63 = sideRelationshipReasons63; sideRelationshipReasons63 = () => [];
        const ok = acceptSideRelationship63(L.id, P.id);
        out.acc = { ok, rec: s.log[0]?.title, open: sideRelationship63(L.id)?.open27588 != null, disc: (s.familyLife.sideDiscoveries63 || []).some(x => x.otherId === L.id) };
        out.sec = secrets85(P).length;
        const titles = [];
        const st0 = P.inner.strain;
        { const lg0 = s.log[0]; for (let i = 0; i < 4; i++) mon(); for (const e of s.log) { if (e === lg0) break; titles.push(e.title); } }
        out.know = !!P.know27585; out.strainJ = Math.round((P.inner.strain - st0) * 10) / 10; out.titles = titles;
        out.link = !!sideRelationship63(L.id);
        out.om = s.poly27588?.om?.[P.id] || 0;
        // Независимый — почти без ревности
        if (window.meta27588) {
          out.revJ = meta27588.review(P);
          P.character43.ids = ['trait-17']; out.revI = meta27588.review(P);
        }
        const st1 = P.inner.strain;
        for (let i = 0; i < 3; i++) mon();
        out.strainI = Math.round((P.inner.strain - st1) * 10) / 10;
        if (!window.meta27588) { out.base = true; out.bad = __bad(); return out; }
        // ---- пересмотр договорённости ----
        __close(); __room();
        const tq = s.clock.ticks;
        const res = persuade27586(P, 'open88', { key: String(tq) });
        openQ({ type: 'rev27588', id: P.id, t: tq, pt: P.pact27585.t });
        out.rw = win();
        out.keep = __btn(/^Уговорить оставить как есть$/);
        out.res = { yes: res.yes, comp: res.comp, out: res.out };
        const rr = __rand(); __click(/^Уговорить оставить как есть$/); out.rand = rr();
        out.after = { pact: P.pact27585?.k, link: !!sideRelationship63(L.id), k: sideRelationship63(L.id)?.k27585 || 0, rec: s.log[0]?.title };
        __close();
        // устаревшее окно не приходит
        openQ({ type: 'rev27588', id: P.id, t: tq, pt: -99 }); out.stale = win().title;
        __close();
        // ---- «Вернуться к верности» заканчивает связи ----
        if (sideRelationship63(L.id)) saveSideRelationships63(activeSideRelationships63().filter(l => l.otherId !== L.id));
        P.pact27585 = { k: 'open', t: s.clock.ticks, by: 'player' }; delete P.know27585;
        const L2 = mk('Друг', 65, { trust: 60, aff: 70, g: 'f', age: 37 }); L2.inner.desire = 80;
        acceptSideRelationship63(L2.id, P.id);
        sideRelationshipReasons63 = R63;
        out.l2 = !!sideRelationship63(L2.id);
        pactMenu85(P.id);
        out.pw = win();
        __click(/^Вернуться к верности$/);
        out.close = { pact: P.pact27585?.k, link: !!sideRelationship63(L2.id), rec: s.log.slice(0, 3).map(e => e.title) };
        __close();
        // ---- свои отношения партнёра ----
        P.pact27585 = { k: 'open', t: s.clock.ticks, by: 'player' };
        P.character43.ids = [];
        const K = meta27588.start(P);
        out.meta = K ? { role: K.role, label: kinLabel2757(K), g: K.gender, rec: s.log[0]?.title, of: meta27588.of(P)?.id === K.id } : null;
        __close(); personDetail(P.id); out.metaBtn = !!document.querySelector('#modal [data-k27588="meta"]'); __close();
        s.character43 = s.character43 || {}; s.character43.ids = ['trait-15'];
        const t2 = [];
        __room(); const lg0 = s.log[0]; mon(); for (const e of s.log) { if (e === lg0) break; t2.push(e.title + ' | ' + e.text); }
        out.heroJ = t2;
        { const r0 = P.role; P.role = 'Бывший партнер'; out.metaGone = kinLabel2757(K); P.role = r0; }
        meta27588.end(P);
        out.metaEnd = { of: meta27588.of(P), role: K?.role };
        render(); const A = SNAP(); render(); out.render = SNAP() === A;
        out.bad = __bad();
        return out;
      });
      if (r.error) check(false, 'сценарий 7 без ошибок', r.error);
      else {
        note('7. ' + JSON.stringify({ acc: r.acc, sec: r.sec, know: r.know, strainJ: r.strainJ, strainI: r.strainI, titles: r.titles, revJ: r.revJ, revI: r.revI }));
        if (!BASE) {
          note('7б. ' + JSON.stringify({ rw: r.rw && r.rw.title, keep: r.keep, res: r.res, after: r.after, stale: r.stale, close: r.close, meta: r.meta, metaBtn: r.metaBtn, heroJ: r.heroJ, metaEnd: r.metaEnd }));
          check(r.acc.ok && /^Отношения вне пары · /.test(r.acc.rec) && r.acc.open && !r.acc.disc, '7. связь при открытой договорённости — запись «Отношения вне пары», без «раскрыть через три месяца»', r.acc);
          check(r.sec === 0 && !r.know && r.link, '7. не тайна: подозрение и раскрытие её не видят', { sec: r.sec, know: r.know });
          check(r.strainJ >= 4 && r.strainJ > r.strainI + 2, '7. ревность по чертам: Ревнивый — напряжение растёт, Независимый — почти нет', { j: r.strainJ, i: r.strainI });
          check(r.revJ > r.revI, '7. пересмотр: у Ревнивого шанс выше, чем у Независимого', { j: r.revJ, i: r.revI });
          check(r.titles.some(t => /^Дети знают · /.test(t)), '7. дети с 12 лет узнают — запись', r.titles);
          check(/^Пересмотреть договорённость · /.test(r.rw.title) && r.rw.labels.includes('Снова только вдвоём') && r.rw.labels.includes('Расстаться'), '7. окно «Пересмотреть договорённость»', r.rw);
          check(r.keep && r.keep.t.includes('согласится — ' + Math.round(r.res.yes * 100) + '%'), '7. «Уговорить оставить как есть»: число на кнопке — уговор 275.86', { b: r.keep, r: r.res });
          const ok = r.res.out === 'yes' ? r.after.pact === 'open' && r.after.link && /^Договорённость остаётся · /.test(r.after.rec)
            : r.res.out === 'comp' ? r.after.pact === 'open' && !r.after.link && /^Договорились о границах · /.test(r.after.rec)
              : r.after.pact === 'mono' && r.after.link && r.after.k === 1 && /^Снова только вдвоём · /.test(r.after.rec);
          check(ok, '7. исход уговора = бросок', { r: r.res, a: r.after });
          check(r.rand === 0, '8. окно пересмотра не тратит случайных чисел игры', r.rand);
          check(!/^Пересмотреть договорённость/.test(r.stale || ''), '7. устаревшее окно пересмотра не приходит', r.stale);
          check(r.l2 && r.close.pact === 'mono' && !r.close.link && r.close.rec.some(t => /^Отношения вне пары закончились · /.test(t)), '7. «Вернуться к верности» заканчивает отношения вне пары', r.close);
          check(r.meta && r.meta.role === 'Партнёр близкого' && /^Партнёр(ша)? вашей партнёрши$/.test(r.meta.label) && /^Открыто · /.test(r.meta.rec) && r.meta.of && r.metaBtn, '7. свои отношения партнёра: человек с подписью, кнопка в карточке партнёра', { m: r.meta, b: r.metaBtn });
          check(r.om >= 4, '7. месяцы открытых отношений копятся в месяце (финал 309)', r.om);
          check(!/вашей партнёрши/.test(r.metaGone || ''), '7. пара кончилась — подпись «партнёр вашей партнёрши» снимается', r.metaGone);
          check(r.heroJ.some(t => /^Ревность · .*проводит вечер не дома/.test(t)), '7. ваша ревность (Ревнивый) — запись', r.heroJ);
          check(!r.metaEnd.of && r.metaEnd.role === 'Знакомый', '7. отношения партнёра закончились', r.metaEnd);
          check(r.render, '8. отрисовка не пишет (7)');
        } else check(r.know || r.sec > 0 || !/^Отношения вне пары/.test(r.acc.rec || ''), 'BASE: связь вне пары по-прежнему «тайная»', r.acc);
        check(r.bad.length === 0, '8. NaN нет (7)', r.bad);
      }
      check(errors.length === 0, 'ошибок страницы нет (7)', errors.slice(0, 5));
      await pg.context().close();
    }

    // ---------- 9. По проверке: стыки второго брака ----------
    if (!BASE) {
      const { pg, errors } = await page(browser, { country: 'eg', seed: 275884 });
      const r = await ev(pg, () => {
        const out = {};
        __adult({ age: 40 });
        s.orientation = 'hetero';
        for (const q of s.people) if (q.role === 'Партнер') q.alive = false;
        const W = mk('Партнер', 70, { trust: 85, aff: 80, strain: 0, g: 'f', age: 38 }); W.married = true; W.partnerSince = s.year - 6; W.cohabit = true;
        const K = mk('Друг', 75, { trust: 85, aff: 95, strain: 0, g: 'f', age: 30 }); K.inner.desire = 95;
        // ваш ребёнок от неё, дело 275.81: живёт у мамы, алименты
        const kid = mk('Ребенок', 40, { age: 4, g: 'm' }); kid.birth49 = { method: 'birth', parents: ['player', K.id] }; kid.bio27 = { parents: ['player', K.id] }; kid.side27585 = { mom: K.id, t: s.clock.ticks - 40, own: 1 };
        s.div27581 = { c: { [K.id]: { t: s.clock.ticks - 40, st: 'done', kids: [kid.id], n: 0, w: K.id, how: 'deal', done: s.clock.ticks - 40, side27585: 1, cc: s.country } } };
        ensureRelations();
        const lines = () => (lines27514().out || []).filter(x => /^(alim27581|poly27588)/.test(x.id)).map(x => x.id.replace(/:.*/, ''));
        out.l0 = lines();
        // свадьба первой жены оплачена, ещё не прошла
        s.wed27580 = { pid: W.id, t: s.clock.ticks, until: s.clock.ticks + 12, st: 'paid', fmt: 'sign', guests: [], amt: 1, paid: s.clock.ticks, at: s.clock.ticks + 1 };
        const R = Math.random; Math.random = () => 0.99; try { marry27588(K, ''); } finally { Math.random = R; }
        __close();
        if (W.role !== 'Партнер') { W.role = 'Партнер'; W.married = true; W.divorced = false; W.cohabit = true; delete W.wife27588.end; }
        K.cohabit = false;
        out.case = s.div27581.c[K.id].st; out.own = !!kid.side27585.own; out.l1 = lines();
        out.wed1 = { pid: s.wed27580.pid === W.id, st: s.wed27580.st, q: (s.poly27588.wq || []).includes(K.id) };
        mon();
        out.wed2 = { pid: s.wed27580.pid === K.id, st: s.wed27580.st };
        // финал: партнёр до конца — первая жена
        { const H = JSON.parse(JSON.stringify(s)); out.p309 = partner309(H.people.filter(p => p?.role === 'Партнер'))?.id === W.id; }
        // «Разговор · вторая жена»: совместный быт — серый
        __close(); talk(K.id); __click(/^Обсудить планы и границы сейчас/);
        out.talk = { title: win().title, b: __btn(/^Предложить жить вместе/) };
        __close();
        // встречи вдвоём: окно видит её партнёром
        __close(); meetingsMenu53(K.id); out.meetTitle = win().title; __close();
        // мужчина в браке с мужчиной — закон
        const g0 = W.gender; W.gender = 'm'; out.male = meta27588.law(); W.gender = g0;
        // «Расстаться» со второй женой — окно 275.79 и конец пары
        breakup(K.id); out.bw = win();
        __click(/^Расстаться$/); __close();
        out.br = { role: K.role, married: K.married, divorced: K.divorced, pair: !!K.pair27579 };
        mon();
        out.br2 = { end: K.wife27588?.end != null, cp: currentPartner()?.id === W.id, wives: meta27588.wives().length };
        // развод с первой при живой второй — «главной» становится та, с кем брак
        const J = mk('Друг', 75, { trust: 85, aff: 95, strain: 0, g: 'f', age: 31 });
        Math.random = () => 0.99; try { marry27588(J, ''); } finally { Math.random = R; }
        __close();
        if (W.role !== 'Партнер') { W.role = 'Партнер'; W.married = true; W.divorced = false; W.cohabit = true; delete W.wife27588.end; }
        W.married = false; W.divorced = true;
        out.div = currentPartner()?.id === J.id;
        out.bad = __bad();
        return out;
      });
      if (r.error) check(false, 'сценарий 9 без ошибок', r.error);
      else {
        note('9. ' + JSON.stringify(r));
        check(r.l0.includes('alim27581') && r.case === 'over' && !r.own && !r.l1.includes('alim27581') && r.l1.includes('poly27588'), '9. брак с мамой вашего ребёнка: дело 275.81 закрыто, алиментов нет — только содержание', r);
        check(r.wed1.pid && r.wed1.st === 'paid' && r.wed1.q, '9. оплаченная свадьба первой жены не затирается — свадьба второй ждёт', r.wed1);
        check(r.wed2.pid && r.wed2.st === 'open', '9. первая свадьба прошла — открылась свадьба второй жены', r.wed2);
        check(r.p309, '9. финал 309: «партнёр до конца» — первая жена');
        check(r.talk.b && r.talk.b.d && /первой женой/.test(r.talk.b.t), '9. «Разговор · вторая жена»: «Предложить жить вместе» серая с причиной', r.talk);
        check(/^Встречи · /.test(r.meetTitle || ''), '9. встречи со второй женой открываются', r.meetTitle);
        check(/женаты на женщине/.test(r.male), '9. брак с мужчиной — второй брак по закону о жёнах невозможен', r.male);
        check(r.br.role === 'Бывший партнер' && !r.br.married && r.br.divorced && r.br.pair && r.br2.end && r.br2.cp && r.br2.wives === 1, '9. «Расстаться» со второй женой — расставание 275.79, брак расторгнут', { a: r.br, b: r.br2, w: r.bw && r.bw.title });
        check(r.div, '9. развод с первой — «главная» та, с кем брак продолжается');
        check(r.bad.length === 0, '8. NaN нет (9)', r.bad);
      }
      check(errors.length === 0, 'ошибок страницы нет (9)', errors.slice(0, 5));
      await pg.context().close();
    }
  } finally {
    await browser.close();
  }
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
