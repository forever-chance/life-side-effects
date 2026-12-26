// Проверки сборки 513 «Серый заработок: последствия» (grey513-data.js, grey513.js, grey513-win.js).
//   node tools/verify513_grey.js            — с индексом цен 294
//   INF=off node tools/verify513_grey.js    — без индекса
//   BASE=1 — index.html без grey513*.js: проверки нового поведения падают.
//  0. Подключение. 1. Без window.__grey513On (512 включён) — s побайтово как без файлов 513, и при поимке.
//  2. Поимка → дело в списке суда 94, «Вскрылось», обвинение через 2 мес.: адвокат (цена = списание), сделка, «оправдают — N%» = исход.
//  3. Срок: приговор, работа кончается (jail513), heroAway416 'jail', courtCustody94, партнёр решает, быт казённый,
//     съёмное жильё теряется, глава срока (записи), «На свободе», поиск работы.
//  4. Дети без второго родителя — вместо срока условно; дети со вторым родителем — к нему (275.81).
//  5. След: резюме 299 строже, «Трудовая история», финал 309; дело закрыли — подозрение 512 держится.
//  6. (проверка) Дети со вторым родителем — к нему (275.81, how jail513), одна запись; быт казённый; штраф — рассрочка;
//     пособия 283 в заключении нет; прогноз в заключении = факт.
//  7. (проверка) Откат: прежняя сборка без grey512/513 с новой fixes27590-q.js — «Расследования и суд» с делом g513 открываются.
//  8. (проверка) Пока идёт следствие — новых предложений 512 нет; окно обвинения у шлюза — суд ждёт; вас нет дома — суд
//     переносят; тексты месяцев («Суд назначен на март 2040»), строка дела в списке.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = D('index.html');
const BASE = process.env.BASE === '1';
const NOX = INDEX0.replace(/<script src="grey513(-data|-win)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NOX : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1600) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'ru', seed = 512, gender = 'f', on = true, index = INDEX, age = '0', keepSave = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { if (on) { window.__grey512On = 1; window.__grey513On = 1; } else window.__grey512On = 1; }, on);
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
  }, [seed, country, gender, age, keepSave]);
  return { pg, ctx, errors };
}

(async () => {
  console.log((BASE ? 'BASE: без grey513*.js' : 'код: grey513*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  if (want(0)) {
    const ORD = require('./order_check');
    const order = ORD.scripts(INDEX0);
    const a = order.indexOf('grey512.js'), d = order.indexOf('grey513-data.js'), j = order.indexOf('grey513.js'), f90 = order.indexOf('fixes27590-data.js');
    const w = order.indexOf('grey513-win.js'), g = order.indexOf('gate277b.js');
    check(BASE || d === a + 1 && j === d + 1 && f90 > j, '0. grey513-data.js и grey513.js — сразу после grey512.js, перед fixes27590*.js', order.slice(a, j + 2));
    check(BASE || w > 0 && w < g, '0. grey513-win.js — до gate277b.js');
    const raw = D('offline-assets.json'), off = JSON.parse(raw);
    check(BASE || ['grey513.js', 'grey513-data.js', 'grey513-win.js'].every(x => off.includes(x)) && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json');
    check(BASE || require('./lib/ver454').cache(D('offline-worker.js'), 378), '0. кэш 317.378 или новее');
    const ta = D('tools/text_audit.py');
    check(BASE || ['LIVE_DATA', 'MARKUP_FILES'].every(n => new RegExp(n + " = \\{[^}]*'grey513-data\\.js'").test(ta)) && (+((D('tools/order_check.js').match(/grey513:\s*(\d+)/)||[])[1]||0) >= 513), '0. text_audit и LATE.grey513');
    const src = BASE ? '' : D('grey513.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
    check(BASE || src && !/Math\.random\s*\(/.test(src.replace(/Math\.random\s*=\s*function/g, '')) && !/^(let|var) /m.test(src) && /delete F\.grey513/.test(src), '0. без Math.random и верхних let/var; продолжение 274 снимает s.grey513');
    const dd = D('director277-data.js');
    check(BASE || /pendingClass277\.grey513='answer'/.test(dd) && /\['must',\{fn:'grey513m'\}\]/.test(dd) && require('./lib/ver454').dv(INDEX0, 378), '0. классы в director277-data.js');
    const cl = D('docs/CLAUDE-full.md');
    check(BASE || /513 «Серый заработок: последствия»/.test(cl.split('\n## ')[0]) && /Серый заработок: последствия с 513/.test(cl) && fs.existsSync(path.join(ROOT, 'CHANGES-513.txt')) && /\['513',/.test(D('ui453-data.js')), '0. CLAUDE.md, CHANGES-513.txt, «Что нового»');
    const out = require('child_process').spawnSync('python3', ['tools/text_audit.py'], { cwd: ROOT });
    check(out.status === 0 && !/grey513/.test(String(out.stdout)), '0. text_audit — выход 0, grey513 без замечаний');
  }
  const browser = [1, 2, 3, 4, 5, 6, 7, 8].some(want) ? await chromium.launch() : null;
  const prep = () => {
    __month(); __grow(32);
    s.cash = Math.max(300000, s.cash);
    const g = __kin('Знакомый', 'm', 34, { bond: 50 }); g.city18 = residenceCity(); g.country = s.country;
    window.__giver = g;
    window.__catch = (k = 'papers') => { s.grey512 = null; start512(g.id, k, true, .01, .2); const e = cur512(); for (let i = 0; i < e.m; i++) __month(); return typeof cases513 === 'function' ? cases513().at(-1) : null; };
  };
  const PREP = '(' + prep.toString() + ')';
  try {
    if (want(1)) {
      const run = async index => {
        const { pg, ctx, errors } = await page(browser, { on: false, index, seed: 5131, country: 'ru', age: '18' });
        const r = await ev(pg, (prepS) => { eval(prepS)(); delete s.savedAt; s.grey512 = null; start512(__giver.id, 'papers', true, .01, .2); for (let i = 0; i < 8; i++) __month(); render(); delete s.savedAt; return { snap: SNAP(), z: !!s.grey513, c: (s.justice91?.cases94 || []).length }; }, PREP);
        await ctx.close(); return { r, errors };
      };
      const a = await run(INDEX0), b = await run(NOX);
      let dd = '';
      if (a.r && b.r && a.r.snap !== b.r.snap) { const { pg, ctx } = await page(browser, { on: false }); dd = await ev(pg, ([A, B]) => __diff(A, B), [a.r.snap, b.r.snap]); await ctx.close(); }
      check(!BASE && a.r && b.r && !a.r.error && a.r.snap === b.r.snap && !a.r.z && a.r.c === 0, '1. без window.__grey513On: поимка 512 — s побайтово как без файлов 513', dd || a.r);
      check(!a.errors.length && !b.errors.length, '1. ошибок страницы нет', [...a.errors, ...b.errors].slice(0, 3));
    }
    if (want(2)) {
      const { pg, ctx, errors } = await page(browser, { seed: 5132, age: '18', gender: 'm' });
      const r = await ev(pg, (prepS) => {
        if (typeof caught513 !== 'function') return { none: true };
        eval(prepS)();
        const out = {};
        const q = __catch('papers');
        out.q = q ? { st: q.status, g: q.g513.st, key: q.key } : null;
        out.rec = s.log.slice(0, 8).map(e => e.title);
        out.list = (() => { courtList94(); const L = __labels(); __close(); return L; })();
        __month(); __month();
        const w0 = s.pending.find(x => x.type === 'grey513') || (s.director277?.g?.held || []).map(h => h.q).find(x => x?.type === 'grey513');
        out.win = q.g513.st === 'charged'; out.dbg = [q.g513.st, q.g513.due, s.clock.ticks, q.status, s.pending.map(x=>x.type)];
        const w = w0 || (q.g513.st === 'charged' ? { type: 'grey513', k: 'charge', c: q.id, t: s.clock.ticks } : null);
        if (w) { s.pending = [w]; __room(); resolvePending(); out.title = __title(); out.labels = __labels(); out.text = __modal();
          const fee = fee513(q), c0 = s.cash, pL = .2, want = roll436(key513(q)) < Math.min(cfg513.free.max, cfg513.free.base + cfg513.free.lawyer);
          const b = __btnOf(/^Нанять адвоката/); if (b) b.click();
          out.fee = [fee, Math.round(c0 - s.cash), q.g513.lawyer]; out.want = want; }
        __close();
        for (let i = 0; i < 3; i++) __month();
        out.after = q.status; out.rec2 = s.log.slice(0, 12).map(e => e.title);
        out.bad = __bad(); out.err = window.__err513 || window.__err512 || null;
        return out;
      }, PREP);
      if (!r || r.none || r.error) check(false, '2. поимка и обвинение', r);
      else {
        check(r.q && r.q.st === 'g513' && r.q.key === 'grey512_papers' && r.rec.some(t => /^Вскрылось · Бумаги/.test(t)), '2. попались — дело 94 со статусом g513, «Вскрылось · Бумаги»', r);
        check(r.list.some(l => /Бумаги/.test(l)), '2. дело в «Расследования и суд»', r.list);
        check(r.win && /^Обвинение · /.test(r.title || '') && r.labels.some(l => /^Нанять адвоката · /.test(l)) && r.labels.some(l => /^Сделка со следствием/.test(l)) && /оправдают — \d+%/.test(r.text), '2. окно обвинения: адвокат, сделка, «оправдают — N%»', [r.title, r.labels, r.dbg]);
        check(r.fee && Math.abs(r.fee[0] - r.fee[1]) <= 1 && r.fee[2], '2. адвокат: цена = списание', r.fee);
        check(r.want ? r.after === 'closed' : r.after === 'convicted', '2. «оправдают — N%» = исход', [r.want, r.after]);
        check(!r.bad.length && !r.err, '2. NaN нет', [r.bad, r.err]);
      }
      check(!errors.length, '2. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }
    if (want(3)) {
      const { pg, ctx, errors } = await page(browser, { seed: 5133, age: '18', gender: 'f' });
      const r = await ev(pg, (prepS) => {
        if (typeof caught513 !== 'function') return { none: true };
        eval(prepS)();
        cfg513.free.base = 0; cfg513.free.lawyer = 0;
        const out = {};
        s.job = { title: 'Кассир', professionId: 'cashier', profession: 'cashier', salary: countries[s.country].wage * .8, hours28: 40, workplace: { country: s.country, city: residenceCity(), area: s.housing?.area }, start: s.clock.ticks, tenure: 0 };
        const P = __kin('Партнер', 'm', 33, { bond: 80 }); P.cohabit = true; P.inner = Object.assign(P.inner || {}, { trust: 85, strain: 5 });
        const q = __catch('papers');
        for (let i = 0; i < 4; i++) __month();
        out.st = q.status; out.sent = q.sentence; out.job = !!s.job; out.emp = path16().experience.employment.at(-1)?.reason;
        out.away = heroAway416(s.clock.ticks)?.why; out.cust = courtCustody94();
        out.partner = P.role; out.rec = s.log.slice(0, 20).map(e => e.title);
        out.bills = (s.debts || []).filter(d => d.billKind32 === 'grey513').length;
        const ch = []; for (let i = 0; i < 8; i++) { __month(true); if (s.pending.some(x => x.type === 'grey513' && x.k === 'out')) { out.outWin = true; const w = s.pending.find(x => x.type === 'grey513'); s.pending = [w]; __room(); resolvePending(); out.outLabels = __labels(); const b = __btnOf(/^Сразу искать работу/); if (b) b.click(); } s.pending = []; if ($('#modal').open) closeModal(); }
        out.rec2 = s.log.slice(0, 40).map(e => e.title).filter(t => /Первые недели|Свидание|Письмо|Мастерская|Скоро на свободу|На свободе|Освобождение|Тишина/.test(t));
        out.rel = s.log.slice(0, 40).filter(e => e.title === 'Освобождение').length; out.free = s.log.slice(0, 40).filter(e => e.title === 'На свободе').length;
        out.search = !!path16().search;
        out.odds = (() => { const o = odds299(s.country, .6, {}); return [o.resume, o.parts?.rec513]; })();
        out.why = whyWork415({ reason: 'jail513' });
        out.bad = __bad(); out.err = window.__err513 || window.__err512 || null;
        return out;
      }, PREP);
      if (!r || r.none || r.error) check(false, '3. срок', r);
      else {
        check(r.st === 'convicted' && r.sent?.kind === 'custody' && r.sent.ends - r.sent.starts === 6, '3. приговор: полгода заключения (бумаги, без адвоката)', r.sent);
        check(!r.job && r.emp === 'jail513', '3. работа кончилась записью reason jail513', [r.job, r.emp]);
        check(r.away === 'jail' && r.cust, '3. где вы — под стражей (heroAway416), courtCustody94', [r.away, r.cust]);
        check(r.rec.some(t => /^Ждёт · /.test(t) || / уходит$/.test(t)) && r.rec.some(t => /^Приговор · /.test(t)), '3. партнёр решает; запись приговора', r.rec);
        check(r.outWin && r.outLabels.some(l => /^Позвонить родным/.test(l)), '3. «На свободе» с вариантами', r.outLabels);
        check(r.rec2.length >= 2 && r.search, '3. глава срока — записи; поиск работы включился', [r.rec2, r.search]);
        check(r.rel === 0 && r.free === 1, '3. освобождение — одна запись «На свободе» (прежняя «Освобождение» 94 не дублирует)', [r.rel, r.free]);
        check(r.odds[1] === .7, '3. резюме 299 строже после срока', r.odds);
        check(/срок/.test(r.why), '3. «Трудовая история» — своя причина', r.why);
        check(!r.bad.length && !r.err, '3. NaN нет', [r.bad, r.err]);
      }
      check(!errors.length, '3. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }
    if (want(4)) {
      const { pg, ctx, errors } = await page(browser, { seed: 5134, age: '18', gender: 'f' });
      const r = await ev(pg, (prepS) => {
        if (typeof caught513 !== 'function') return { none: true };
        eval(prepS)();
        cfg513.free.base = 0; cfg513.free.lawyer = 0;
        s.housing.mode = 'rent'; s.housing.occupant = null; const kid = __kin('Ребенок', 'm', 7, { parentId: 'player' }); kid.bio27 = kid.bio27 || {}; kid.bio27.parents = ['player']; kid.country = s.country; kid.city18 = residenceCity();
        const q = __catch('papers');
        for (let i = 0; i < 4; i++) __month();
        return { sent: q.sentence, mercy: q.g513.sent?.mercy, rec: s.log.slice(0, 10).map(e => e.text).join(' ').slice(0, 600), bad: __bad() };
      }, PREP);
      if (!r || r.none || r.error) check(false, '4. дети', r);
      else check(r.sent?.kind === 'probation' && r.mercy === 'kids' && /детях/.test(r.rec), '4. дети без второго родителя — вместо срока условно', r);
      check(!errors.length, '4. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }
    if (want(5)) {
      const { pg, ctx, errors } = await page(browser, { seed: 5135, age: '18', gender: 'm' });
      const r = await ev(pg, (prepS) => {
        if (typeof caught513 !== 'function') return { none: true };
        eval(prepS)();
        cfg513.free.base = .99; cfg513.free.max = .99;
        const q = __catch('cash');
        for (let i = 0; i < 4; i++) __month();
        const st = q.status; for (let i = 0; i < 40; i++) __month();
        workHistory415(); const h = __modal(); __close();
        return { st, heat: s.grey512.heat, h: /дело закрыли/.test(h), rec: s.log.some(e => /^Дело закрыто · /.test(e.title)), bad: __bad() };
      }, PREP);
      if (!r || r.none || r.error) check(false, '5. дело закрыли', r);
      else {
        check(r.st === 'closed' && r.rec, '5. дело закрыли за недостатком доказательств', r);
        check(r.heat >= .099 && r.h, '5. подозрение держится; «Трудовая история» помнит', r);
      }
      check(!errors.length, '5. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }
    if (want(6)) {
      const { pg, ctx, errors } = await page(browser, { seed: 5136, age: '18', gender: 'f' });
      const r = await ev(pg, (prepS) => {
        if (typeof caught513 !== 'function') return { none: true };
        window.__div341On = 1; window.__custody446On = 1; window.__custody498On = 1;
        eval(prepS)();
        cfg513.free.base = 0; cfg513.free.lawyer = 0;
        s.housing.mode = 'rent'; s.housing.occupant = null; s.pets = [];
        const E = __kin('Бывший партнер', 'm', 37, { bond: 40 }); E.country = s.country; E.city18 = residenceCity(); E.cohabit = false;
        const kid = __kin('Ребенок', 'f', 9, { parentId: 'player' }); kid.bio27 = kid.bio27 || {}; kid.bio27.parents = ['player', E.id]; kid.country = s.country; kid.city18 = residenceCity();
        const out = {};
        const q = __catch('papers');
        for (let i = 0; i < 8 && q.status === 'g513'; i++) { if (q.g513.st === 'charged' && s.clock.ticks + 1 >= q.g513.due) s.cash = 1000; __month(); }
        out.sent = q.sentence; out.mercy = q.g513.sent?.mercy;
        const cs = s.div27581?.c?.[E.id];
        out.case = cs ? { w: cs.w, how: cs.how, kids: cs.kids } : null;
        out.with = typeof with27581 === 'function' ? with27581(kid)?.id : null;
        out.kidCc = kid.country === E.country;
        out.kidRec = s.log.slice(0, 20).filter(e => /^Дети у папы$/.test(e.title)).map(e => e.text);
        out.svc = svcHome95(s.clock.ticks);
        out.bill = (s.debts || []).filter(d => d.billKind32 === 'grey513').map(d => Math.round(d.balance));
        const b = ben283(), b0 = B513.ben283(); out.ben = [b.ub, b.assist]; out.ben0 = Math.round(b0.ub + b0.assist);
        s.cash += 400000;
        out.F = forecast27514(3).map(x => Math.round(x.cash));
        const f = []; for (let k = 0; k < 3; k++) { __month(); f.push(Math.round(s.cash)); }
        out.diff = out.F.map((v, i) => v - f[i]);
        out.bad = __bad(); out.err = window.__err513 || window.__err512 || null;
        return out;
      }, PREP);
      if (!r || r.none || r.error) check(false, '6. дети ко второму родителю', r);
      else {
        check(r.sent?.kind === 'custody' && !r.mercy, '6. второй родитель есть — срок, а не условно', [r.sent, r.mercy]);
        check(r.case && r.case.w !== 'player' && r.case.how === 'jail513' && r.with && r.kidCc, '6. дети у второго родителя: дело 275.81 (how jail513), страна и город — его', r.case);
        check(r.kidRec.length === 1 && /живёт у папы/.test(r.kidRec[0]), '6. одна запись «Дети у папы»', r.kidRec);
        check(r.svc === true, '6. детей дома нет — быт за решёткой казённый');
        check(r.bill.length === 1 && r.bill[0] > 0, '6. денег на штраф не хватило — рассрочка в «Долгах»', r.bill);
        check(r.ben[0] === 0 && r.ben[1] === 0 && r.ben0 > 0, '6. в заключении пособия и социальной помощи 283 нет (без обёртки была бы помощь ' + r.ben0 + ')', [r.ben, r.ben0]);
        check(r.diff.every(x => Math.abs(x) <= 1), '6. прогноз в заключении (рассрочка штрафа) = факт', { F: r.F, diff: r.diff });
        check(!r.bad.length && !r.err, '6. NaN нет', [r.bad, r.err]);
      }
      check(!errors.length, '6. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }
    if (want(7)) {
      const OLD = INDEX0.replace(/<script src="grey51[23](-data|-win)?\.js[^"]*"><\/script>/g, '');
      const { pg, ctx, errors } = await page(browser, { seed: 5137, age: '18', gender: 'm', index: OLD });
      const r = await ev(pg, () => {
        const out = { cfg: typeof cfg513 !== 'undefined', q: !!window.__q513 };
        const C = courtCases94(), T = s.clock.ticks;
        C.push({ id: 'case94-g1', tick: T, country: s.country, city: residenceCity(), key: 'grey512_papers', status: 'g513', history: [{ tick: T, status: 'g513' }], g513: { k: 'papers', st: 'charged', due: T + 2 } });
        C.push({ id: 'case94-g2', tick: T, country: s.country, city: residenceCity(), key: 'grey512_cash', status: 'convicted', decided: T, sentence: { kind: 'probation', starts: T, ends: T + 12 }, history: [{ tick: T, status: 'convicted' }], g513: { k: 'cash', st: 'done', sent: { kind: 'probation', m: 12 } } });
        try { courtList94(); out.list = __labels(); __close(); courtMenu94('case94-g1'); out.m1 = __modal(); __close(); courtMenu94('case94-g2'); out.m2 = __title(); __close(); __month(); __month(); __month(); } catch (e) { out.err = String(e && e.message || e); }
        out.st = C.find(q => q.id === 'case94-g1')?.status;
        return out;
      });
      check(!r.cfg && r.q && !r.err && (r.list || []).some(l => /Бумаги/.test(l)) && (r.list || []).some(l => /Чужие деньги/.test(l)) && /Следствие/.test(r.m1 || '') && /Чужие деньги/.test(r.m2 || ''), '7. откат: прежняя сборка с новой fixes27590-q.js — список дел и окно дела открываются', r);
      check(r.st === 'g513', '7. откат: дело стоит (суда в прежней сборке нет), не теряется', r.st);
      check(!errors.length, '7. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }
    if (want(8)) {
      const { pg, ctx, errors } = await page(browser, { seed: 5138, age: '18', gender: 'm' });
      const r = await ev(pg, (prepS) => {
        if (typeof caught513 !== 'function') return { none: true };
        eval(prepS)();
        const out = {};
        s.grey512 = null; start512(__giver.id, 'resale', true, .01, .2);
        const e = cur512(); for (let i = 0; i < e.m; i++) __month();
        const q = cases513().at(-1);
        // Следствие: предложений нет.
        const h0 = h512; h512 = () => 0; s.job = null; s.cash = 10; s.grey512.next = 0; s.grey512.never = false; s.pending = [];
        try { offerMonth512(s.clock.ticks); out.offerProbe = s.pending.some(x => x.type === 'grey512'); s.pending = [];
          const st0 = q.status; q.status = 'convicted'; offerMonth512(s.clock.ticks); out.offerFree = s.pending.some(x => x.type === 'grey512'); q.status = st0; s.pending = []; s.grey512.next = 0;
        } finally { h512 = h0; }
        // Обвинение — текст месяца в именительном.
        for (let i = 0; i < 4 && q.g513.st === 'probe'; i++) __month();
        out.charge = s.log.find(x => /^Обвинение · /.test(x.title))?.text || '';
        out.line = courtLine513(q);
        courtList94(); out.list = __labels(); out.listText = __modal(); __close();
        // Окно у шлюза — суд ждёт; вас нет дома — переносят.
        const T = s.clock.ticks; q.g513.due = T; s.grey513.mt = null;
        const g = (s.director277 ??= {}).g ??= {}; g.held = g.held || []; g.held.push({ q: { type: 'grey513', k: 'charge', c: q.id, t: T }, t: T });
        month513(); out.heldSt = q.status;
        g.held = g.held.filter(h => h?.q?.type !== 'grey513'); s.grey513.mt = null;
        const ha = heroAway416; heroAway416 = () => ({ why: 'trip', until: T + 1 });
        try { month513(); } finally { heroAway416 = ha; }
        out.moved = [q.status, q.g513.moved, q.g513.due - T];
        q.g513.due = T; s.grey513.mt = null; month513(); out.after = q.status;
        out.bad = __bad(); out.err = window.__err513 || window.__err512 || null;
        return out;
      }, PREP);
      if (!r || r.none || r.error) check(false, '8. следствие и суд', r);
      else {
        check(r.offerProbe === false && r.offerFree === true, '8. пока идёт следствие — с новыми предложениями не приходят', [r.offerProbe, r.offerFree]);
        check(/Суд назначен на [а-яё]+ \d{4}\./.test(r.charge) && !/Суд — [а-яё]+я /.test(r.charge), '8. «Суд назначен на март 2040» (месяц в именительном)', r.charge);
        check(/^Суд назначен на /.test(r.line) && (r.list || []).length > 0 && /Суд назначен на/.test(r.listText), '8. строка дела в «Расследования и суд» — что с делом сейчас', [r.line, r.listText.slice(0, 300)]);
        check(r.heldSt === 'g513', '8. окно обвинения у шлюза — суд ждёт ответа', r.heldSt);
        check(r.moved[0] === 'g513' && r.moved[1] === 1 && r.moved[2] === 1, '8. вас нет дома — суд перенесли на месяц', r.moved);
        check(['convicted', 'closed'].includes(r.after), '8. потом суд идёт', r.after);
        check(!r.bad.length && !r.err, '8. NaN нет', [r.bad, r.err]);
      }
      check(!errors.length, '8. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }
  } finally { if (browser) await browser.close(); }
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
