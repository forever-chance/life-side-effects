// Проверки сборки 495 «Сам на заработках» (ofw495-data.js, ofw495.js, ofw495-win.js).
//   node tools/verify495_ofw.js            — с индексом цен 294
//   INF=off node tools/verify495_ofw.js    — без индекса
//   BASE=1 — index.html без ofw495*.js: проверки нового поведения падают.
// Игра раздаётся с диска, сервер не нужен; детерминизм — tools/det27567.js с зерном. ONLY=0,1… — разделы.
//  0. Подключение: порядок, офлайн-список, кэш, text_audit, классы, без Math.random, lookbehind и верхних let/var.
//  1. Под webdriver без window.__ofw495On — s побайтово как без файлов 495 (Филиппины с 18 лет, 36 мес.).
//  2. Окно «Работа по контракту»: «Найти действие», предложения, подтверждение, причины серых (страна, дети без
//     присмотра, учёба), подпись в долг.
//  3. Отъезд: работа дома кончается с вылетом, запись, где вы (heroAt278, heroAway416), неделя, отклики закрыты.
//  4. Деньги: прогноз = факт через месяц вылета и 8 месяцев за границей; строки = пришедшее; долг агентству;
//     помощь родителям — в кошелёк; monthlyBudget; пособие 283 не идёт.
//  5. Отпуск и новый контракт: прогноз полгода = факт через отпуск и новый контракт; «вернуться насовсем».
//  6. Сцены через шлюз: видеозвонок, коробка (деньги = кнопка), «Контракт кончается».
//  7. Жизнь с контрактом до конца: без ошибок и NaN.
//  8. По рецензии: с кем дети (партнёр на заработках 410 и родные в другом городе — не в счёт; дети у второго родителя
//     и у бабушки — не держат), перерыв 299 и «первая работа» 305, запись о пособии 283 при вылете, уход «сам» 58,
//     замки дел дома, планы 420, «Продлить» после maxAge, коробка без денег, контракт чужой страны.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = D('index.html');
const BASE = process.env.BASE === '1';
const NO495 = INDEX0.replace(/<script src="ofw495(-data|-win)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NO495 : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1600) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'ph', seed = 495, gender = 'f', on = true, index = INDEX, age = '0', keepSave = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { if (on) { window.__ofw495On = 1; window.__ofw410On = 1; window.__abroad402On = 1; } }, on);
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
  console.log((BASE ? 'BASE: без ofw495*.js' : 'код: ofw495*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  if (want(0)) {
    const ORD = require('./order_check');
    const order = ORD.scripts(INDEX0);
    const d = order.indexOf('ofw495-data.js'), j = order.indexOf('ofw495.js'), f87 = order.indexOf('fixes487.js'), f90 = order.indexOf('fixes27590-data.js');
    const w = order.indexOf('ofw495-win.js'), g = order.indexOf('gate277b.js'), w410 = order.indexOf('ofw410-win.js');
    check(BASE || d > f87 && j === d + 1 && f90 > j && ORD.tail(order, j, f90), '0. ofw495-data.js и ofw495.js — после fixes487.js, перед fixes27590*.js', order.slice(d - 2, j + 3));
    check(BASE || w > w410 && w < g, '0. ofw495-win.js — до gate277b.js');
    const raw = D('offline-assets.json'), off = JSON.parse(raw);
    check(BASE || ['ofw495.js', 'ofw495-data.js', 'ofw495-win.js'].every(x => off.includes(x)) && JSON.stringify(off) === raw.trim() && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: три файла, одна строка, по порядку');
    check(BASE || require('./lib/ver454').cache(D('offline-worker.js'), 354), '0. кэш life-offline-317.354 или новее');
    const ta = D('tools/text_audit.py');
    check(BASE || ['LIVE_DATA', 'MARKUP_FILES'].every(n => new RegExp(n + " = \\{[^}]*'ofw495-data\\.js'").test(ta)), '0. ofw495-data.js — в LIVE_DATA и MARKUP_FILES');
    check(BASE || /ofw495: 495/.test(D('tools/order_check.js')), '0. LATE.ofw495 = 495');
    const src = BASE ? '' : D('ofw495.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
    check(BASE || src && !/Math\.random\s*\(/.test(src.replace(/Math\.random\s*=\s*function/g, '')) && !/\(\?<[!=]/.test(src + D('ofw495-data.js') + D('ofw495-win.js')), '0. случайных чисел игры не бросает, без lookbehind');
    check(BASE || src && !/^(let|var) /m.test(src), '0. верхних let/var нет');
    check(BASE || /delete F\.ofw495/.test(src) && /noTry351: true/.test(src), '0. продолжение 274 снимает s.ofw495; варианты сцен — noTry351');
    const dd = D('director277-data.js');
    check(BASE || /pendingClass277\.ofw495='answer'/.test(dd) && /\['answer',\{fn:'ofw495'\}\]/.test(dd) && /\['must',\{fn:'ofw495m'\}\]/.test(dd) && /freqTable277\.ofw495/.test(dd) && require('./lib/ver454').dv(INDEX0, 354), '0. классы — в director277-data.js (?v поднят)');
    const cl = D('docs/CLAUDE-full.md');
    check(BASE || /495 «Сам на заработках»/.test(cl.split('\n## ')[0]) && /Сам на заработках с 495/.test(cl) && fs.existsSync(path.join(ROOT, 'CHANGES-495.txt')), '0. CLAUDE.md (наверху и раздел), CHANGES-495.txt');
    check(BASE || +(/name:'(\d+)'/.exec(D('launch414-data.js'))||[])[1] >= 495 && /\['495','Сам на заработках'/.test(D('ui453-data.js')), '0. build414 и «Что нового»');
    const out = require('child_process').spawnSync('python3', ['tools/text_audit.py'], { cwd: ROOT });
    check(out.status === 0 && !/ofw495/.test(String(out.stdout)), '0. text_audit — выход 0, ofw495 без замечаний', String(out.stdout).split('\n').filter(l => /ofw495/.test(l)).slice(0, 5));
  }

  const browser = [1, 2, 3, 4, 5, 6, 7, 8].some(want) ? await chromium.launch() : null;
  // Общая подготовка героя: Филиппины, 30 лет, работа, деньги.
  const prep = () => {
    __month(); __grow(30);
    s.cash = Math.max(s.cash, 400000);
    if (!s.job) {
      const x = path16(); try { if (typeof makeVacancies16 === 'function' && !(x.vacancies || []).length) x.vacancies = makeVacancies16(); } catch (e) {}
      const v = (x.vacancies || []).find(v => { try { return !jobEligibility16(v).why.length; } catch (e) { return false; } });
      if (v) { try { startJob16(v); } catch (e) {} }
      if (!s.job) s.job = { title: 'Кассир', professionId: 'cashier', profession: 'cashier', salary: countries[s.country].wage * .8, hours28: 40, workplace: { country: s.country, city: residenceCity(), area: s.housing?.area }, start: s.clock.ticks, tenure: 0 };
    }
  };
  const PREP = '(' + prep.toString() + ')';
  try {
    if (want(1)) {
      const run = async index => {
        const { pg, ctx, errors } = await page(browser, { on: false, index, seed: 4951, country: 'ph', age: '18' });
        const r = await ev(pg, () => { delete s.savedAt; for (let i = 0; i < 36; i++) __month(); render(); try { financeMenu(); __close(); } catch (e) {} delete s.savedAt; return { snap: SNAP(), z: !!s.ofw495 }; });
        await ctx.close(); return { r, errors };
      };
      const a = await run(INDEX0), b = await run(NO495);
      let dd = '';
      if (a.r && b.r && a.r.snap !== b.r.snap) { const { pg, ctx } = await page(browser, { on: false }); dd = await ev(pg, ([A, B]) => __diff(A, B), [a.r.snap, b.r.snap]); await ctx.close(); }
      check(!BASE && a.r && b.r && !a.r.error && a.r.snap === b.r.snap && a.r.z === false, '1. без window.__ofw495On: Филиппины с 18 лет, 36 месяцев — s побайтово как без файлов 495', dd || a.r);
      check(a.errors.length === 0 && b.errors.length === 0, '1. ошибок страницы нет', [...a.errors, ...b.errors].slice(0, 3));
    }

    if (want(2)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4952, age: '18', gender: 'f' });
      const r = await ev(pg, (prepS) => {
        if (typeof menu495 !== 'function') return { none: true };
        eval(prepS)();
        const out = {};
        const act = actionCatalog24().find(a => a.id === 'ofw495');
        out.act = act ? [act.label, act.reason] : null;
        out.offers = offers495().map(o => [o.d, o.j, o.inc]);
        menu495(); out.title = __title(); out.labels = __labels(); out.text = __modal();
        const b = __btnOf(/на руки/); if (b) b.click();
        out.conf = __title(); out.confLabels = __labels(); out.confText = __modal();
        __close();
        // Дети без присмотра — серая.
        const kid = __kin('Ребенок', 'm', 6, { parentId: 'player' }); kid.bio27 = kid.bio27 || {}; kid.bio27.parents = ['player']; kid.country = s.country; kid.city18 = residenceCity();
        const par = s.people.filter(p => ['Мать', 'Отец', 'Брат', 'Сестра'].includes(p.role) && p.alive !== false); par.forEach(p => p.alive = false);
        out.kidsWhy = why495();
        kid.alive = false;
        const P = __kin('Партнер', 'm', 32, { married: true, cohabit: true });
        kid.alive = true;
        out.kidsWhy2 = why495(); out.carer = carer495()?.id === P.id;
        kid.alive = false; par.forEach(p => p.alive = true);
        // Страна без контракта.
        const cc = s.country; s.country = 'de'; out.de = why495(); s.country = cc;
        // Подпись в долг.
        const o = offers495()[0], fee = fee495(), lp = loanPlan495(fee, o.inc);
        out.go = go495(o, 'loan'); out.c = { ...cur495() }; out.lp = lp; out.net = netOf495(o.inc);
        out.again = why495();
        return out;
      }, PREP);
      check(!BASE && r && !r.none && r.act && r.act[1] === '' && r.offers.length >= 2, '2. «Найти действие» — «Работа по контракту за границей», агентство даёт предложения', r);
      check(!BASE && r && r.title === 'Работа по контракту' && r.labels.filter(l => /на руки/.test(l)).length >= 2, '2. окно агентства: предложения с суммой на руки', r && r.labels);
      check(!BASE && r && /Оформить в долг агентству/.test(r.confLabels.join('|')) && /Оплатить оформление/.test(r.confLabels.join('|')) && /работу придётся оставить/.test(r.confText), '2. подтверждение: оплатить сразу или в долг; про нынешнюю работу', r && [r.conf, r.confLabels, r.confText]);
      check(!BASE && r && /Детей не с кем оставить/.test(r.kidsWhy) && r.kidsWhy2 === '' && r.carer, '2. дети без присмотра — серая; с партнёром дома — можно', r && [r.kidsWhy, r.kidsWhy2, r.carer]);
      check(!BASE && r && /не уезжают/.test(r.de || ''), '2. Германия — так не уезжают', r && r.de);
      check(!BASE && r && r.go === true && r.c.st === 'wait' && r.c.dbt > 0 && r.c.dp <= r.net * .5 + 1 && /уже идёт контракт/.test(r.again), '2. подпись в долг: долг агентству, платёж не больше половины на руки', r && [r.c, r.lp, r.net]);
      check(!errors.length, '2. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(3) || want(4)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4953, age: '18', gender: 'm' });
      const r = await ev(pg, (prepS) => {
        if (typeof menu495 !== 'function') return { none: true };
        eval(prepS)();
        const out = { m: [] };
        const mom = __kin('Мать', 'f', 58, { bond: 75, cash: 1000 }); mom.city18 = 'Себу'; mom.country = s.country;
        const o = offers495()[0];
        out.jobBefore = !!s.job;
        const F0 = forecast27514(1)[0].cash;
        go495(o, 'loan');
        const c = cur495();
        out.F = forecast27514(8).map(x => Math.round(x.cash));
        out.lines = [1, 2, 3].map(k => at27514(k, () => { const L = lines27514(); return [(L.inc.find(x => x.id === 'ofw495') || {}).v || 0, (L.out.find(x => x.id === 'ofw495debt') || {}).v || 0]; }));
        out.mb = monthlyBudget().ofw495 || 0;
        const facts = [];
        __month(); facts.push(Math.round(s.cash));
        out.jobAfter = !!s.job; out.st = c.st; out.rec = s.log.slice(0, 6).map(e => e.title);
        out.where = heroAt278(); out.away = heroAway416(s.clock.ticks); out.why = jobWhy495(); try { const v0 = (path16().vacancies || [])[0]; if (v0) out.why += ' / ' + (jobEligibility16(v0).why || []).join(' · '); } catch (e) {}
        out.sched = schedule23().ofw495; out.week = (week276().lines || []).find(l => l.key === 'ofw495')?.label || '';
        out.emp = path16().experience.employment.at(-1);
        for (let k = 1; k < 8; k++) { __month(); facts.push(Math.round(s.cash)); }
        out.facts = facts; out.diff = out.F.map((v, i) => v - facts[i]);
        out.dPaid = c.dPaid; out.dbt = c.dbt; out.got = c.got;
        // Помощь маме: строка = пришло в её кошелёк, прогноз = факт.
        c.help = { id: mom.id, amt: nice495(netOf495(c.inc) * .15) };
        const F2 = forecast27514(4).map(x => Math.round(x.cash)), mc0 = mom.privateCash, h0 = c.hTot || 0, f2 = [];
        const hl = at27514(1, () => (lines27514().out.find(x => x.id === 'ofw495help') || {}).v || 0);
        for (let k = 0; k < 4; k++) { __month(); f2.push(Math.round(s.cash)); }
        out.diff2 = F2.map((v, i) => v - f2[i]);
        out.help = [Math.round(hl * 4), Math.round((c.hTot || 0) - h0)];
        out.ben = typeof ben283 === 'function' ? ben283() : null;
        out.bad = __bad(); out.err = window.__err495 || null;
        return out;
      }, PREP);
      if (!r || r.none || r.error) check(false, '3–4. отъезд и деньги', r);
      else {
        check(r.jobBefore && !r.jobAfter && r.st === 'on' && r.rec.some(t => /^Уезжаете на заработки · /.test(t)) && r.emp?.reason === 'ofw495', '3. вылет: работа дома кончилась (reason ofw495), контракт идёт, запись «Уезжаете на заработки»', r);
        check(r.where?.at === 'ofw495' && /на заработках/.test(r.where.text) && r.away?.why === 'ofw495', '3. где вы: heroAt278 и heroAway416 — на заработках', [r.where, r.away]);
        check(/на заработках по контракту/.test(r.why) && r.sched === 48 && /^Контракт · /.test(r.week), '3. отклики дома закрыты; неделя — «Контракт · …» 48 ч', [r.why, r.sched, r.week]);
        check(r.diff.every(x => Math.abs(x) <= 1), '4. прогноз 8 месяцев (через месяц вылета) = факт', { F: r.F, facts: r.facts, lines: r.lines });
        check(r.lines[0][0] > 0 && r.lines[0][1] > 0 && r.mb === r.lines[0][0], '4. строки «Заработок по контракту» и «Долг агентству»; monthlyBudget', [r.lines, r.mb]);
        check(r.dPaid > 0 && Math.abs(r.dPaid - r.dbt) <= r.dbt * .05 + 2, '4. долг агентству погашен из заработка', [r.dPaid, r.dbt]);
        check(r.diff2.every(x => Math.abs(x) <= 1) && r.help[0] > 0 && Math.abs(r.help[0] - r.help[1]) <= 4, '4. помощь маме: прогноз = факт, строка = пришло в её кошелёк', [r.diff2, r.help]);
        check(!r.ben || (r.ben.ub === 0 && r.ben.assist === 0), '4. пособие и соцпомощь 283 за границей не идут', r.ben);
        check(!r.bad.length && !r.err, '4. NaN нет, ошибок 495 нет', [r.bad, r.err]);
      }
      check(!errors.length, '3–4. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(5)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4955, age: '18', gender: 'f' });
      const r = await ev(pg, (prepS) => {
        if (typeof menu495 !== 'function') return { none: true };
        eval(prepS)();
        const out = {};
        go495(offers495()[0], 'now');
        __month(); __month();
        const c = cur495();
        c.t1 = s.clock.ticks + 3; // контракт кончается через 3 месяца; продление — по умолчанию
        const F = forecast27514(6).map(x => Math.round(x.cash)), facts = [], segs = [];
        for (let k = 0; k < 6; k++) { __month(); facts.push(Math.round(s.cash)); segs.push(c.st); }
        out.diff = F.map((v, i) => v - facts[i]); out.segs = segs; out.n = c.n;
        out.recs = s.log.slice(0, 20).map(e => e.title).filter(t => /В отпуске дома|Обратно на заработки/.test(t));
        // Вернуться насовсем.
        c.t1 = s.clock.ticks + 2; renew495(false);
        const F2 = forecast27514(4).map(x => Math.round(x.cash)), f2 = [];
        for (let k = 0; k < 4; k++) { __month(); f2.push(Math.round(s.cash)); }
        out.diff2 = F2.map((v, i) => v - f2[i]);
        out.done = !cur495() && (s.ofw495.hist || []).length === 1; out.back = s.log.slice(0, 10).some(e => e.title === 'Вернулись насовсем');
        out.home = heroAt278().at; out.cool = why495();
        out.bad = __bad();
        return out;
      }, PREP);
      check(!BASE && r && !r.none && r.diff.every(x => Math.abs(x) <= 1) && r.segs.includes('leave') && r.n === 2 && r.recs.length >= 2, '5. отпуск и новый контракт: прогноз полгода = факт, записи', r);
      check(!BASE && r && r.diff2.every(x => Math.abs(x) <= 1) && r.done && r.back && r.home !== 'ofw495' && /недавно вернулись/.test(r.cool), '5. «вернуться насовсем»: прогноз = факт, запись, дома, пауза', r);
      check(!BASE && r && !r.bad?.length, '5. NaN нет', r && r.bad);
      check(!errors.length, '5. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(6)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4956, age: '18', gender: 'f' });
      const r = await ev(pg, (prepS) => {
        if (typeof menu495 !== 'function') return { none: true };
        eval(prepS)();
        const out = {};
        const P = __kin('Партнер', 'm', 33, { married: true, cohabit: true });
        go495(offers495()[0], 'now'); __month(); __month();
        const c = cur495();
        const open = (k, n) => { s.pending = [{ type: 'ofw495', k, n: n || null, t: s.clock.ticks, cn: c.nAll }]; __room(); resolvePending(); return [__title(), __labels()]; };
        out.call = open('call', P.id);
        const a0 = P.inner?.affection; const b1 = __btnOf(/подольше/); if (b1) b1.click(); out.callA = [a0, P.inner?.affection]; __close();
        out.box = open('box');
        const cash0 = s.cash, cost = boxCost495(c); const b2 = __btnOf(/Собрать коробку/); if (b2) b2.click(); out.boxPaid = [Math.round(cash0 - s.cash), cost]; __close();
        c.t1 = s.clock.ticks + 2;
        out.renew = open('renew');
        const b3 = __btnOf(/Вернуться домой насовсем/); if (b3) b3.click(); out.ren = c.ren; __close();
        // Сам месяц ставит окно «Контракт кончается»?
        const c2 = cur495(); c2.ren = null; s.ofw495.seen = {}; s.pending = []; c2.t1 = s.clock.ticks + 3;
        __month(true); out.queued = (s.pending || []).map(q => q.type + ':' + q.k).join(',') + '|' + __title();
        out.bad = __bad();
        return out;
      }, PREP);
      check(!BASE && r && !r.none && /^Видеозвонок · /.test(r.call[0]) && r.call[1].some(l => /подольше/.test(l)) && r.callA[1] > r.callA[0], '6. видеозвонок: окно и тепло', r);
      check(!BASE && r && r.box[0] === 'Коробка домой' && r.boxPaid[0] === r.boxPaid[1] && r.boxPaid[1] > 0, '6. коробка: деньги = кнопка', r && [r.box, r.boxPaid]);
      check(!BASE && r && r.renew[0] === 'Контракт кончается' && r.ren === false, '6. «Контракт кончается»: «Вернуться домой насовсем»', r && [r.renew, r.ren]);
      check(!BASE && r && /ofw495:renew|Контракт кончается/.test(r.queued), '6. месяц сам ставит окно «Контракт кончается»', r && r.queued);
      check(!errors.length, '6. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(7)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4957, age: '18', gender: 'm' });
      const r = await ev(pg, (prepS) => {
        if (typeof menu495 !== 'function') return { none: true };
        eval(prepS)();
        go495(offers495()[0], 'loan');
        const out = { scenes: {} };
        __kin('Партнер', 'f', 30, { married: true, cohabit: true }); const kk = __kin('Ребенок', 'm', 7, { parentId: 'player' }); kk.bio27 = kk.bio27 || {}; kk.bio27.parents = ['player']; kk.country = s.country; kk.city18 = residenceCity();
        for (let i = 0; i < 40; i++) {
          s.clock.running = false; s.illness = null; __room(); advanceMonth();
          for (let k = 0; k < 4 && s.pending.length; k++) { const q = s.pending[0]; if (q.type === 'ofw495') out.scenes[q.k] = (out.scenes[q.k] || 0) + 1; resolvePending(); const b = [...document.querySelectorAll('#modal .options button')].find(x => !x.disabled); if (b) b.click(); else { s.pending.shift(); } if ($('#modal').open) closeModal(); }
          s.pending = [];
          if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if ($('#modal').open) closeModal(); s.pending = []; }
        }
        out.recs = s.log.filter(e => /^(Уезжаете на заработки|В отпуске дома|Обратно на заработки|Вернулись насовсем)/.test(e.title)).map(e => e.title);
        out.bad = __bad(); out.err = window.__err495 || null; out.st = cur495()?.st || 'done';
        return out;
      }, PREP);
      check(!BASE && r && !r.none && !r.err && r.bad.length === 0 && r.recs.length >= 2 && (r.scenes.call || 0) + (r.scenes.box || 0) > 0, '7. 40 месяцев с контрактом (партнёр и ребёнок дома): без ошибок и NaN, записи отъезда и отпуска, сцены приходят сами', r);
      console.log('     ', JSON.stringify(r && { recs: r.recs, scenes: r.scenes, st: r.st }));
      check(!errors.length, '7. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(8)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4958, age: '18', gender: 'f' });
      const r = await ev(pg, (prepS) => {
        if (typeof menu495 !== 'function') return { none: true };
        eval(prepS)();
        const out = {}, city = residenceCity(), other = (cities[s.country] || []).find(c => c !== city);
        const kid = __kin('Ребенок', 'm', 8, { parentId: 'player' }); kid.bio27 = kid.bio27 || {}; kid.bio27.parents = ['player']; kid.country = s.country; kid.city18 = city;
        s.people.filter(p => ['Мать', 'Отец', 'Брат', 'Сестра'].includes(p.role) && p.alive !== false).forEach(p => p.alive = false);
        // Партнёр дома — с ним; партнёр на заработках 410 — не в счёт.
        const P = __kin('Партнер', 'f', 31, { married: true, cohabit: true }); P.country = s.country;
        out.carerP = carer495()?.id === P.id;
        const c410 = __contract(P, 'on', { left: 12 });
        out.c410 = !!c410 && episode410(P);
        out.carerP410 = carer495() == null && /Детей не с кем/.test(why495());
        delete st410().c[P.id]; P.alive = false;
        // Мама в другом городе — не в счёт; в вашем — да.
        const mom = __kin('Мать', 'f', 55); mom.country = s.country; mom.city18 = other;
        out.momFar = carer495() == null && /Детей не с кем/.test(why495());
        mom.city18 = city; out.momNear = carer495()?.id === mom.id && why495() === '';
        mom.alive = false;
        // Ребёнок живёт не с вами (другой город — у второго родителя) или у бабушки надолго — присмотр не нужен.
        kid.city18 = other; out.kidFar = why495() === '' && (typeof kidsCare495 === 'function' ? kidsCare495().length : -1) === 0 && kidsHome495().length === 1;
        kid.city18 = city; kid.teen289 = { away: { long: 1, until: s.clock.ticks + 24 } }; out.kidGran = why495() === '';
        kid.teen289 = null; kid.alive = false;
        // Вылет: перерыв 299 — 0, «первая работа» 305 — нет, записи о пособии 283 нет.
        __month(); __month(); out.jobBefore = !!s.job && !!s.pension283?.job; // месяц с работой: 283 запомнил работу
        const o = offers495()[0];
        out.go = go495(o, 'now');
        __month();
        out.claimRec = s.log.slice(0, 12).map(e => e.title).filter(t => /пособи/i.test(t));
        out.jobGone = !s.job && path16().experience.employment.at(-1)?.reason === 'ofw495';
        out.gapAbroad = []; for (let k = 0; k < 3; k++) { __month(); out.gapAbroad.push(gapMonths299()); }
        out.idle = idleNow305(path16());
        // Уход «сам» из-за границы невозможен.
        const m2 = __kin('Мать', 'f', 72); m2.country = s.country; m2.city18 = city;
        m2.aging58 = Object.assign(m2.aging58 || {}, { care: { mode: 'self', status: 'active', hours: 3, country: s.country, city } });
        out.elder = [(B495.elderCareAvailable58 || elderCareAvailable58)(m2, m2.aging58.care), elderCareAvailable58(m2, m2.aging58.care), elderSelfHours58()];
        m2.alive = false;
        // Замки дел дома.
        const x = path16(), clubs0 = JSON.stringify(s.clubs19 || null);
        out.locks = [studyStart16('nope', 'self'), !!x.study, joinClub19('art'), JSON.stringify(s.clubs19 || null) === clubs0, queueMove68('city', other, 'rent'), startEnterprise152 ? startEnterprise152('BZ001') : false];
        // Планы 385/412: шаг в месяцы контракта — не задумывается.
        out.away420 = typeof cfg420 !== 'undefined' && cfg420.awayWhy.includes('ofw495') && typeof blockedWin420 === 'function' && blockedWin420(6, 2);
        // «Продлить» после maxAge — серая; renew495(true) не проходит.
        const c = cur495(); const a0 = c.age0; c.age0 = 57;
        status495(); const rb = [...document.querySelectorAll('#modal button')].find(b => /Продлить контракт/.test(b.textContent));
        out.renBtn = rb ? [rb.disabled || rb.getAttribute('aria-disabled') === 'true', rb.textContent] : null; __close();
        renew495(true); out.renAfter = c.ren;
        s.pending = [{ type: 'ofw495', k: 'renew', t: s.clock.ticks, cn: c.nAll }]; __room(); resolvePending();
        const yb = [...document.querySelectorAll('#modal button')].find(b => /Продлить ещё/.test(b.textContent));
        out.renScene = yb ? (yb.disabled || yb.getAttribute('aria-disabled') === 'true') : null; __close();
        c.age0 = a0;
        // Коробка без денег — причина про коробку, не про оформление.
        const cash0 = s.cash; s.cash = 0;
        s.pending = [{ type: 'ofw495', k: 'box', t: s.clock.ticks, cn: c.nAll }]; __room(); resolvePending(); out.boxWhy = __modal(); __close();
        s.cash = cash0;
        // Контракт другой страны (переехали кнопкой до хода месяца) — денег и «за границей» нет.
        const cc0 = c.o; c.o = 'de'; out.foreign = [money495t(s.clock.ticks + 1).inc, abroadAt495(s.clock.ticks), jobWhy495()]; c.o = cc0;
        // Возвращение: перерыв — от конца контракта.
        c.ren = false; c.t1 = s.clock.ticks + 1; __month(); __month(); __month();
        const H = (s.ofw495.hist || []).at(-1);
        out.back = !cur495() && !!H; out.gapBack = [gapMonths299(), s.clock.ticks - (H?.end ?? 0)]; out.idleBack = idleNow305(path16());
        out.bad = __bad(); out.err = window.__err495 || null;
        return out;
      }, PREP);
      if (!r || r.none || r.error) check(false, '8. рецензия', r);
      else {
        check(r.carerP && r.c410 && r.carerP410, '8. партнёр дома — с детьми; партнёр на заработках 410 — нет («Детей не с кем»)', r);
        check(r.momFar && r.momNear, '8. мама в другом городе — не присмотр; в вашем — присмотр', [r.momFar, r.momNear]);
        check(r.kidFar && r.kidGran, '8. ребёнок у второго родителя в другом городе или у бабушки надолго — уехать можно', [r.kidFar, r.kidGran]);
        check(r.jobBefore && r.go && r.jobGone && r.claimRec.length === 0, '8. вылет: работа кончилась, записи о пособии 283 нет', [r.jobBefore, r.claimRec]);
        check(r.gapAbroad.every(g => g === 0) && r.idle === false, '8. за границей: перерыв 299 — 0, «первая работа» 305 — нет', [r.gapAbroad, r.idle]);
        check(r.elder[0] === true && r.elder[1] === false, '8. помогать маме «самой» из-за границы нельзя', r.elder);
        check(r.locks[0] === false && r.locks[1] === false && r.locks[2] === false && r.locks[3] && r.locks[4] === false && r.locks[5] === false, '8. замки: учёба, клуб, переезд, своё дело — нет', r.locks);
        check(r.away420, '8. свои планы 420: шаг в месяцы контракта — не задумываются', r.away420);
        check(r.renBtn && r.renBtn[0] && r.renAfter == null && r.renScene === true, '8. «Продлить» после 58 лет — серая (окно и сцена), renew495(true) не проходит', [r.renBtn, r.renAfter, r.renScene]);
        check(/денег на коробку/.test(r.boxWhy) && !/оформление/.test(r.boxWhy), '8. коробка без денег — причина про коробку', r.boxWhy.slice(0, 300));
        check(r.foreign[0] === 0 && r.foreign[1] === false && r.foreign[2] === '', '8. контракт другой страны: денег и «за границей» нет', r.foreign);
        check(r.back && r.gapBack[0] === r.gapBack[1] && r.gapBack[0] >= 1 && r.idleBack === false, '8. после возвращения перерыв — от конца контракта, «первая работа» — нет', [r.back, r.gapBack, r.idleBack]);
        check(!r.bad.length && !r.err, '8. NaN нет, ошибок 495 нет', [r.bad, r.err]);
      }
      check(!errors.length, '8. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }
  } finally { if (browser) await browser.close(); }
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
