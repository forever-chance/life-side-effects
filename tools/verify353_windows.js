// Проверки сборки 353 «Окна и отмена» (fixes353-data.js, fixes353.js).
//   node tools/verify353_windows.js            — с индексом цен 294
//   INF=off node tools/verify353_windows.js    — без индекса
//   BASE=1 — index.html без fixes353*.js: проверки нового поведения падают.
// Игра раздаётся с диска, сервер не нужен. Телефон 360×740.
//  0. Подключение: после fixes351.js, перед fixes27590*.js и forks306.js; офлайн-список, кэш 317.116, text_audit,
//     director277-data, CLAUDE.md, CHANGES-353.txt, release-suite; без Math.random, lookbehind и верхних let/var.
//  1. Окна-карточки «Быт и договорённости», «Разговор · Имя», «Встречи · Имя», «… · возраст и помощь», «Ссора · Имя»:
//     карточка, без горизонтальной прокрутки, главная кнопка на первом экране, подписи вариантов и choose(i) прежние,
//     заголовок прежний, открытие окна ничего не пишет и не тратит случайные числа; со справкой и подсказками 351 —
//     то же (ссора — из очереди).
//  2. Отмена заявки на разрешение (275.76): «Вернётся» — сбор не вернут, «Снова подать» — срок x.retry; после отмены
//     деньги те же, срок прежний.
//  3. Отзыв заявок без дела в расписании (виза удалённой работы, виза выпускника, лист ожидания): строка в «Обязательствах»,
//     подтверждение, отзыв — статус, деньги те же, «снова» = x.retry; без __w353On — строк нет.
//  4. «Уволиться в конце месяца»: вариант в «Уволиться?», пункт «Ожидают ответа», «Остаться на работе» отменяет; прогноз
//     = факт на 4 месяца; увольнение исполняется ровно один раз; деньги — как при «Да, уволиться» сразу.
//  5. «Выйти из клуба» взрослого — подтверждение с часами и взносом; «Остаться в клубе» — без изменений; выход — 'left'.
//  6. Отрисовка и новые окна ничего не пишут и не тратят случайные числа; без ошибок страницы.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEX0.replace(/<script src="fixes353(-data)?\.js[^"]*"><\/script>/g, '') : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));

async function page(browser, { country = 'es', seed = 353, age = '18', gender = 'f', inf = process.env.INF || '', on = true } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 360, height: 740 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(([inf, on]) => { if (inf === 'off') window.__inf294Off = true; if (on) window.__w353On = true; }, [inf, on]);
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
  await det.beforeBirth(pg, { seed });
  await pg.evaluate(([seed, country, age, gender]) => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', age); set('gender', gender); set('name', '');
    start();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    window.__toasts = []; const t0 = window.toast; window.toast = function (m, ...r) { window.__toasts.push(String(m)); try { return t0.call(this, m, ...r); } catch (e) {} };
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; } if (s.director277) s.director277.y = null; };
    window.__month = () => {
      __close(); s.clock.running = false; s.illness = null; __room(); advanceMonth(); s.pending = []; if ($('#modal').open) closeModal();
      if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); }
    };
    window.__calm = rand => () => .1 + .89 * rand();
    window.__grow = (to = 34) => { const d = to - s.age; s.age = to; s.birthYear = s.year - to; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d; ensureRelations(); };
    window.__person = (role, age = s.age, gender = 'f') => { const p = person(role, age, gender, s.country); p.city18 = residenceCity(); p.country = s.country; s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = 60; p.age = age; p.alive = true; p.gender = gender; if (p.inner) { p.inner.trust = 60; p.inner.strain = 5; p.inner.affection = 60; } return p; };
    window.__adult = (age = 34) => { __grow(age); s.job = generateJob(); s.job.salary = Math.round(c().wage * 1.5); s.cash = c().cost * 6; try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {} __close(); s.cash = c().cost * 6; s.pending = []; s.clock.running = false; s.illness = null; s.workHours = 40; };
    window.__lab = b => ((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim());
    window.__btn = re => [...document.querySelectorAll('#modal .options button, #modal button')].find(b => re.test(__lab(b)));
    window.__click = re => { const b = __btn(re); if (!b) return false; b.click(); return true; };
    window.__rows = () => [...document.querySelectorAll('#modal .top273 .row273')].map(r => ({ l: r.querySelector('dt')?.textContent || '', v: r.querySelector('dd')?.firstChild?.textContent || '', n: r.querySelector('dd small')?.textContent || '' }));
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : v);
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = () => { n++; return R(); }; return () => { Math.random = R; return n; }; };
    // Что окно передало show(): подписи видимых вариантов (порядок = choose(i)) и заголовок — снаружи всех обёрток.
    const S0 = window.show; window.show = function (t, x, o, ...r) { window.__last = { t: String(t), o: (o || []).filter(z => z && !z.hidden).map(z => String(z.label || '').replace(/\s+/g, ' ').trim()) }; return S0.call(this, t, x, o, ...r); };
    window.__shape = () => {
      const m = document.querySelector('#modal'), h = innerHeight;
      const opts = [...m.querySelectorAll('.options button')].filter(b => !b.classList.contains('fix273'));
      const map = opts.map(b => { const n = /choose\((\d+)\)/.exec(b.getAttribute('onclick') || ''); return { l: __lab(b), i: n ? +n[1] : -1 }; });
      const main = [...m.querySelectorAll('.main273 button')].filter(b => !b.hidden);
      const r = main[0]?.getBoundingClientRect();
      return { card: !!m.querySelector('.top273'), h2: m.querySelector('h2')?.textContent || '', sw: document.documentElement.scrollWidth, mw: m.scrollWidth, mc: m.clientWidth,
        mainL: main.map(__lab), first: r ? Math.round(r.bottom) : null, h, map, last: window.__last };
    };
  }, [seed, country, age, gender]);
  await det.afterBirth(pg);
  return { pg, ctx, errors };
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без fixes353*.js' : 'код: fixes353*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 0. Подключение ----------
    {
      const ORD = require('./order_check');
      const order = ORD.scripts(INDEX0);
      const d = order.indexOf('fixes353-data.js'), j = order.indexOf('fixes353.js'), a = order.indexOf('fixes351.js'), k = order.indexOf('forks306.js'), q = order.indexOf('fixes27590-data.js');
      check(BASE || d > a && j === d + 1 && j < q && ORD.tail(order, j, k), '0. fixes353-data.js и fixes353.js — после fixes351.js, перед fixes27590*.js и forks306.js', order.slice(Math.max(0, d - 2), j + 3));
      const raw = fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'), off = JSON.parse(raw);
      check(BASE || off.includes('fixes353.js') && off.includes('fixes353-data.js') && JSON.stringify(off) === raw && !/\n/.test(raw), '0. offline-assets.json: оба файла, одна строка');
      check(BASE || /life-offline-(317\.(11[6-9]|1[2-9]\d|[2-9]\d\d)|31[89]|3[2-9]\d)/.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')), '0. имя кэша поднято (life-offline-317.116 или новее)');
      const audit = fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8');
      check(BASE || /LIVE_DATA = \{[^}]*'fixes353-data\.js'/.test(audit) && /MARKUP_FILES = \{[^}]*'fixes353-data\.js'/.test(audit), '0. fixes353-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
      check(BASE || /Заявка отозвана','Остаётесь на работе'/.test(fs.readFileSync(path.join(ROOT, 'director277-data.js'), 'utf8')), '0. классы записей — строкой в director277-data.js');
      const src = BASE ? '' : fs.readFileSync(path.join(ROOT, 'fixes353.js'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || !/Math\.random/.test(src) && !/\(\?<[!=]/.test(src), '0. новый код случайных чисел игры не тратит, без lookbehind');
      let acorn = null; try { acorn = require('acorn'); } catch (e) { acorn = require('/opt/node-tools/node_modules/acorn'); }
      let lets = [];
      if (!BASE) for (const f of ['fixes353.js', 'fixes353-data.js']) { const ast = acorn.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'), { ecmaVersion: 'latest', sourceType: 'script' }); for (const st of ast.body) if (st.type === 'VariableDeclaration' && st.kind !== 'const') lets.push(f + ':' + st.declarations.map(x => x.id.name).join(',')); }
      check(BASE || !lets.length, '0. верхних let/var нет (проба 351 возвращает только их)', lets);
      const ch = path.join(ROOT, 'CHANGES-353.txt');
      check(BASE || /fixes353/.test(fs.readFileSync(path.join(ROOT, 'docs/CLAUDE-full.md'), 'utf8')) && fs.existsSync(ch) && /verify353_windows/.test(fs.readFileSync(path.join(ROOT, 'docs/handoff/release-suite.sh'), 'utf8')), '0. CLAUDE.md, CHANGES-353.txt, release-suite.sh');
    }

    // ---------- 1. Окна-карточки ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'es' });
      const r = await ev(pg, () => {
        __adult(40); const out = {};
        const P = __person('Партнер', 40, 'm'); P.cohabit = true; P.inner.trust = 70; P.inner.strain = 30;
        const M = s.people.find(p => p.role === 'Мать' && p.alive); M.age = 82; M.health = 40; updateAging58(M);
        const F = __person('Друг', 40, 'f'); F.bond = 70;
        render(); __close();
        const open = (name, fn) => {
          // заготовки окна (ленивое состояние) — до снимка
          try { fn(); } catch (e) {} __close();
          const b0 = SNAP(), st = __rand();
          let err = '';
          try { fn(); } catch (e) { err = String(e); }
          const sh = __shape();
          const n = st();
          sh.wrote = SNAP() !== b0; sh.rnd = n; sh.err = err;
          out[name] = sh; __close();
        };
        open('house', () => householdMenu54());
        open('talk', () => { talk(P.id); __click(/^Обсудить планы и границы сейчас$/); });
        open('talkF', () => { talk(F.id); __click(/^Обсудить планы и границы сейчас$/); });
        open('meet', () => meetingsMenu53(P.id));
        open('meetF', () => meetingsMenu53(F.id));
        open('elder', () => elderMenu58(M.id));
        open('quarrel', () => quarrelMenu86({ topic: 'money', t: s.clock.ticks }, P));
        // 351 включён: справка и подсказки — карточка та же; ссора — из очереди (подсказки с пробой)
        window.__chg351On = true;
        open('house351', () => householdMenu54());
        q86(P).qt = s.clock.ticks;
        __close(); s.pending = [{ type: 'quarrel27586', id: P.id, topic: 'money', t: s.clock.ticks }];
        const b0 = SNAP(); resolvePending(); out.q351 = __shape(); out.q351.wrote = SNAP() !== b0; __close();
        window.__chg351On = false;
        return out;
      });
      if (r.error) check(false, '1. сценарий', r);
      else {
        for (const [k, v] of Object.entries(r)) {
          if (!v || typeof v !== 'object' || !('card' in v)) continue;
          check(v.card, '1. ' + k + ': карточка 273', v);
          check(v.sw <= 360 && v.mw <= v.mc + 1, '1. ' + k + ': без горизонтальной прокрутки на 360', { sw: v.sw, mw: v.mw, mc: v.mc });
          check(v.first != null && v.first <= v.h, '1. ' + k + ': главная кнопка — на первом экране 360×740', { first: v.first, main: v.mainL });
          const yo = x => String(x).replace(/ё/g, 'е'); /* 275.99: на экране — с ё (yoDisplay269 «своё», «жильё»), передано — без */
          const lab = v.last?.o || [], same = v.map.length === lab.length && v.map.every(x => yo(lab[x.i]) === yo(x.l)) && new Set(v.map.map(x => x.i)).size === v.map.length;
          check(same, '1. ' + k + ': подписи и choose(i) — как передало окно', { map: v.map, last: lab });
          check(v.h2 === v.last?.t, '1. ' + k + ': заголовок прежний', [v.h2, v.last?.t]);
          if ('wrote' in v && k !== 'q351') check(!v.wrote && !v.rnd && !v.err, '1. ' + k + ': открытие окна ничего не пишет и не тратит случайных чисел', { wrote: v.wrote, rnd: v.rnd, err: v.err });
        }
        check(r.house && r.house.mainL.length >= 1 && r.house.mainL.length <= 3, '1. «Быт»: 1–3 главные', r.house?.mainL);
        check(r.quarrel && r.quarrel.mainL[0] === r.quarrel.last.o[0], '1. «Ссора»: первая главная — «Договориться: …»', r.quarrel?.mainL);
      }
      check(!errors.length, '1. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 2–5 ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 3531 });
      // 2. Отмена заявки на разрешение
      const r2 = await ev(pg, () => {
        __adult(30); const out = {}, x = path16(), T = s.clock.ticks;
        const a = { id: 'permit-t353', kind: 'work', source: 'x', country: 'nl', probability: .8, roll: .5, status: 'submitted' };
        x.permitApplications.push(a); x.retry['permit-work-nl'] = T + 6;
        task16('pathPermit', 'Разрешение · Нидерланды', 3, { application: a.id }, 2);
        const t = s.clock.tasks.find(t => t.kind === 'pathPermit');
        cancelAsk27576(t.id); out.rows = __rows(); out.card = !!document.querySelector('#modal .top273');
        out.since = sinceMonth273(T + 6).replace(/^с /, '');
        const c0 = s.cash; out.click = __click(/^Отменить$|^Прекратить$/); __close();
        out.cash = [c0, s.cash]; out.status = a.status; out.retry = x.retry['permit-work-nl'] === T + 6;
        return out;
      });
      if (r2.error) check(false, '2. сценарий', r2);
      else {
        const v = l => (r2.rows.find(x => x.l === l) || {}).v || '';
        check(/сбор за подачу не вернут/.test(v('Вернётся')), '2. «Вернётся» — сбор за подачу не вернут', r2.rows);
        check(/Нидерланды/.test(v('Потеряется')), '2. «Потеряется» — заявление на разрешение · страна', r2.rows);
        check(v('Снова подать').includes(r2.since), '2. «Снова подать» — срок x.retry', [v('Снова подать'), r2.since]);
        check(r2.click && r2.status === 'cancelled' && Math.abs(r2.cash[0] - r2.cash[1]) < 1e-6 && r2.retry, '2. отмена: статус, деньги те же, срок повтора прежний', r2);
      }
      // 3. Отзыв заявок без дела в расписании
      const r3 = await ev(pg, () => {
        __close(); const out = {}, x = path16(), T = s.clock.ticks;
        const nv = { id: 'nomad336-t353', kind: 'nomad336', source: 'it', country: 'it', status: 'submitted', probability: .7, roll: .3, due: T + 2, started: T };
        x.permitApplications.push(nv);
        const p = programs16.find(p => p.country === s.country && p.level === 'bachelor') || programs16[0];
        const w = { id: 'adm-t353', program: p.id, status: 'waitlist', probability: .4, roll: .5, submitted: T, v345: { wl: { pr: .5, at: T + 3, ok: true, t: T } } };
        x.applications.push(w); x.retry[p.id] = T + 9;
        const L = items27576().map(i => i.label + ' · ' + i.hint);
        out.items = L.filter(l => /^Заявка · /.test(l));
        window.__w353On = false; out.off = items27576().filter(i => /^app353:/.test(i.key)).length; window.__w353On = true;
        out.waitSince = sinceMonth273(T + 9).replace(/^с /, '');
        withdrawAsk353(w.id); out.wRows = __rows(); out.wMain = [...document.querySelectorAll('#modal .main273 button')].map(__lab);
        const c0 = s.cash; out.no = __click(/^Не отзывать$/); __close(); out.afterNo = w.status;
        withdrawAsk353(w.id); out.yes = __click(/^Отозвать заявку$/); __close();
        out.w = { st: w.status, cash: [c0, s.cash] };
        __month(); __month(); __month(); __month(); out.w.after = w.status;
        withdrawAsk353(nv.id); out.nRows = __rows(); __click(/^Отозвать заявку$/); __close(); out.nv = nv.status;
        out.rec = s.log.slice(0, 12).filter(e => e.title === 'Заявка отозвана').length;
        return out;
      });
      if (r3.error) check(false, '3. сценарий', r3);
      else {
        check(r3.items.length >= 2, '3. «Обязательства»: строки заявок без дела в расписании', r3.items);
        check(r3.off === 0, '3. без __w353On — строк нет', r3.off);
        const v = (rows, l) => (rows.find(x => x.l === l) || {}).v || '';
        check(v(r3.wRows, 'Снова подать').includes(r3.waitSince), '3. лист ожидания: «Снова подать» = x.retry', [r3.wRows, r3.waitSince]);
        check(/денег/.test(v(r3.wRows, 'Вернётся')) && /листе ожидания/.test(v(r3.wRows, 'Потеряется')), '3. лист ожидания: что вернётся и что потеряется', r3.wRows);
        check(r3.wMain.includes('Отозвать заявку') && r3.wMain.includes('Не отзывать'), '3. подтверждение — карточка с двумя главными', r3.wMain);
        check(r3.no && r3.afterNo === 'waitlist', '3. «Не отзывать» — заявка ждёт', r3);
        check(r3.yes && r3.w.st === 'cancelled' && Math.abs(r3.w.cash[0] - r3.w.cash[1]) < 1e-6, '3. отзыв: статус cancelled, деньги те же', r3.w);
        check(r3.w.after === 'cancelled', '3. через 4 месяца лист ожидания не вернул заявку', r3.w);
        check(/сбор за подачу не вернут/.test(v(r3.nRows, 'Вернётся')) && r3.nv === 'cancelled', '3. виза удалённой работы: сбор не вернут, статус cancelled', [r3.nRows, r3.nv]);
        check(r3.rec >= 2, '3. записи «Заявка отозвана»', r3.rec);
      }
      // 4. Уволиться в конце месяца
      const r4 = await ev(pg, () => {
        __close(); const out = {};
        __adult(36); s.cash = c().cost * 8;
        if (typeof thought277 !== 'undefined' && thought277.auto) thought277.auto.base = 0;
        company18();
        quitAsk2732(() => {}, () => {}); out.main = [...document.querySelectorAll('#modal .main273 button')].map(__lab);
        out.later = __click(/^Уволиться в конце месяца$/); __close();
        out.plan = !!s.w353?.quit; out.job = !!s.job;
        out.item = decisionItems24().some(i => i.ref?.kind === 'quit353');
        out.commit = items27576().some(i => i.key === 'quit353');
        openDecision24('quit353', 'x'); out.qMain = [...document.querySelectorAll('#modal .main273 button')].map(__lab);
        __click(/^Остаться на работе$/); __close();
        out.stay = { plan: !!s.w353?.quit, job: !!s.job, rec: s.log[0]?.title };
        // снова — и прогноз = факт на 4 месяца
        const snap = SNAP();
        quitAsk2732(() => {}, () => {}); __click(/^Уволиться в конце месяца$/); __close();
        const F = forecast27514(4); out.F = F.map(f => ({ cash: Math.round(f.cash), notes: f.notes }));
        const n0 = path16().experience.employment.length;
        const seedA = 77; const gen = s0 => { let a = s0 >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
        const R0 = Math.random;
        Math.random = __calm(gen(seedA)); out.fact = []; out.quitLog = 0;
        try { for (let k = 0; k < 4; k++) { const L0 = s.log[0]; __month(); out.fact.push(Math.round(s.cash)); out.quitLog += s.log.slice(0, Math.max(0, s.log.indexOf(L0))).filter(e => e.title === 'Вы покинули компанию').length; } } finally { Math.random = R0; }
        out.emp = path16().experience.employment.length - n0; out.jobAfter = !!s.job; out.planAfter = !!s.w353?.quit;
        // то же, но «Да, уволиться» сразу (career18) — деньги те же
        s = JSON.parse(snap); s.pending = []; s.clock.running = false;
        careerMenu18(); __click(/^Уволиться$/); __click(/^Да, уволиться$/); __close();
        out.nowJob = !!s.job;
        Math.random = __calm(gen(seedA)); out.factNow = [];
        try { for (let k = 0; k < 4; k++) { __month(); out.factNow.push(Math.round(s.cash)); } } finally { Math.random = R0; }
        return out;
      });
      if (r4.error) check(false, '4. сценарий', r4);
      else {
        check(r4.main.includes('Да, уволиться') && r4.main.includes('Уволиться в конце месяца'), '4. «Уволиться?»: «Да, уволиться» и «Уволиться в конце месяца»', r4.main);
        check(r4.later && r4.plan && r4.job, '4. в конце месяца: заявление подано, работа пока есть', r4);
        check(r4.item && r4.commit, '4. пункт «Ожидают ответа» и строка «Обязательств»', r4);
        check(r4.qMain.includes('Остаться на работе'), '4. окно заявления — «Остаться на работе»', r4.qMain);
        check(!r4.stay.plan && r4.stay.job && r4.stay.rec === 'Остаётесь на работе', '4. «Остаться на работе» — план снят, работа есть, запись', r4.stay);
        check(r4.F.length === 4 && r4.F[0].notes.includes('увольнение'), '4. прогноз: пометка «увольнение» в месяце ухода', r4.F);
        const diff = r4.F.map((f, i) => Math.abs(f.cash - r4.fact[i]));
        check(diff.every(d => d <= 1), '4. прогноз = факт 4 месяца', { F: r4.F.map(f => f.cash), fact: r4.fact });
        check(r4.emp === 1 && !r4.jobAfter && !r4.planAfter && r4.quitLog === 1, '4. увольнение исполнено ровно один раз', r4);
        check(!r4.nowJob && JSON.stringify(r4.factNow) === JSON.stringify(r4.fact), '4. деньги — как при «Да, уволиться» сразу', { later: r4.fact, now: r4.factNow });
      }
      // 4б. По проверке: сокращение в декрете после заявления — работу заканчивает прежний путь; устаревшее заявление;
      //     повышение после заявления — снимается тихо.
      const r4b = await ev(pg, () => {
        __close(); const out = {};
        __adult(36); s.cash = c().cost * 8; company18();
        quitAsk2732(() => {}, () => {}); __click(/^Уволиться в конце месяца$/); __close();
        s.job.lay27573 = { t: s.clock.ticks - 2, co: s.job.company18.id };
        quitAsk2732(() => {}, () => {}); out.again = !!__btn(/^Уволиться в конце месяца$/); __close();
        const L0 = s.log[0]; __month();
        out.logs = s.log.slice(0, Math.max(0, s.log.indexOf(L0))).map(e => e.title);
        out.emp = path16().experience.employment.slice(-1)[0]; out.job = !!s.job; out.plan = !!s.w353?.quit;
        // нельзя подать, если работа и так кончается
        __adult(36); company18(); s.job.lay27573 = { t: s.clock.ticks - 2, co: s.job.company18.id };
        quitAsk2732(() => {}, () => {}); const b = __btn(/^Уволиться в конце месяца$/); out.offDisabled = !!b && b.disabled; __close(); delete s.job.lay27573;
        // устаревшее заявление
        __adult(36); company18();
        s.w353 = { v: 353, quit: { due: s.clock.ticks - 3, t: s.clock.ticks - 4, jk: jk353(s.job), co: s.job.company18.id, title: s.job.title } };
        out.staleEnds = contractEnds27530(); open353(); out.stale = { plan: !!s.w353?.quit, rec: s.log[0]?.title, job: !!s.job };
        // повышение после заявления — тихо
        quitAsk2732(() => {}, () => {}); __click(/^Уволиться в конце месяца$/); __close();
        s.job.title = 'Старший ' + s.job.title;
        const L1 = s.log[0]; __month();
        out.promo = { job: !!s.job, logs: s.log.slice(0, Math.max(0, s.log.indexOf(L1))).map(e => e.title), plan: !!s.w353?.quit };
        return out;
      });
      if (r4b.error) check(false, '4б. сценарий', r4b);
      else {
        check(!r4b.job && !r4b.plan && !r4b.logs.includes('Вы покинули компанию') && (r4b.emp?.type === 'redundancy'), '4б. сокращение после заявления — работу кончает сокращение, не «ушли сами»', r4b);
        check(r4b.offDisabled, '4б. работа и так кончается — «Уволиться в конце месяца» серая', r4b.offDisabled);
        check(!r4b.staleEnds && !r4b.stale.plan && r4b.stale.rec === 'Заявление об уходе устарело' && r4b.stale.job, '4б. устаревшее заявление: не считается и снимается с записью', r4b.stale);
        check(r4b.promo.job && !r4b.promo.plan && !r4b.promo.logs.some(l => /Заявление об уходе|Вы покинули/.test(l)), '4б. повышение после заявления — снято тихо, работа продолжается', r4b.promo);
      }
      // 5. Клуб
      const r5 = await ev(pg, () => {
        __close(); const out = {}; s.cash = 1e7;
        const type = Object.keys(clubsCatalog19).find(k => clubAge23(k) && !clubsCatalog19[k].kids);
        joinClub19(type); __close();
        const m = clubState19().memberships.find(m => m.type === type && m.status === 'active');
        if (!m) return { none: type };
        clubDetail19(m.id); __click(/^Выйти из клуба$/); out.card = !!document.querySelector('#modal .top273'); out.rows = __rows(); out.title = document.querySelector('#modal h2')?.textContent;
        __click(/^Остаться в клубе$/); __close(); out.stay = m.status;
        clubDetail19(m.id); __click(/^Выйти из клуба$/); __click(/^Выйти из клуба$/); __close(); out.left = m.status;
        out.hours = String(clubsCatalog19[type].hours);
        // без __w353On — сразу, как раньше
        window.__w353On = false; m.status = 'active';
        clubDetail19(m.id); __click(/^Выйти из клуба$/); __close(); out.off = m.status; window.__w353On = true;
        return out;
      });
      if (r5.error || r5.none) check(false, '5. сценарий', r5);
      else {
        const v = l => (r5.rows.find(x => x.l === l) || {}).v || '';
        check(r5.card && r5.title === 'Выйти из клуба?', '5. «Выйти из клуба?» — карточка', r5);
        check(v('Освободится').includes('+' + r5.hours) && /больше не списывается/.test(v('Взнос')), '5. часы и взнос на карточке', r5.rows);
        check(r5.stay === 'active' && r5.left === 'left', '5. «Остаться» — без изменений, «Выйти» — left', r5);
        check(r5.off === 'left', '5. без __w353On — выход сразу, как раньше', r5);
      }
      // 6. Отрисовка не пишет
      const r6 = await ev(pg, () => {
        __close(); render(); try { commitMenu27576(); } catch (e) {} __close();
        const b0 = SNAP(), st = __rand(); render(); try { commitMenu27576(); } catch (e) {} __close(); try { items27576(); decisionItems24(); forecast27514(3); } catch (e) {} render();
        return { wrote: SNAP() !== b0, n: st() };
      });
      check(!r6.error && !r6.wrote && !r6.n, '6. отрисовка и «Обязательства» ничего не пишут и не тратят случайных чисел', r6);
      check(!errors.length, '2–6. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }
  } catch (e) { check(false, 'исключение', String(e.stack || e)); }
  await browser.close();
  console.log(`\n${pass} ok, ${fail} fail`);
  process.exit(fail ? 1 : 0);
})();
