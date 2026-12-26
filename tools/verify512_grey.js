// Проверки сборки 512 «Серый заработок» (grey512-data.js, grey512.js, grey512-win.js).
//   node tools/verify512_grey.js            — с индексом цен 294
//   INF=off node tools/verify512_grey.js    — без индекса
//   BASE=1 — index.html без grey512*.js: проверки нового поведения падают.
// Игра раздаётся с диска; детерминизм — tools/det27567.js с зерном. ONLY=0,1… — разделы.
//  0. Подключение: порядок, офлайн-список, кэш, text_audit, классы, без Math.random, lookbehind и верхних let/var.
//  1. Под webdriver без window.__grey512On — s побайтово как без файлов 512 (Россия с 18 лет, 36 мес.).
//  2. Окно предложения: «Взяться · … · попадётесь — N%» (noTry351), «Отказаться», «больше не звать»; герой 382 не берётся.
//  3. Деньги: прогноз = факт через всё дело; строка «Серый заработок»; банк (quiet282) не видит; налог 266 — нет; неделя.
//  4. Выход в любой момент: деньги кончаются, прогноз = факт; попались — «Вскрылось», подозрение.
//  5. Кто знает: близкие узнают через меру 460; ультиматум партнёра, «уйдёт — N%» = исход.
//  6. Жизнь с флагом 60 месяцев: без ошибок и NaN, предложение приходит само.
//  7. (проверка) «Ещё полгода» — одна запись; «Догадывается» — одна в месяц; при непустой очереди и открытом деле 513 —
//     без предложения; заголовки не совпадают с чужими («Слово сдержано» 275.86, «Ультиматум» 275.85).
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = D('index.html');
const BASE = process.env.BASE === '1';
const NOX = INDEX0.replace(/<script src="grey512(-data|-win)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NOX : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1600) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'ru', seed = 512, gender = 'f', on = true, index = INDEX, age = '0', keepSave = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { if (on) { window.__grey512On = 1; } }, on);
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
  console.log((BASE ? 'BASE: без grey512*.js' : 'код: grey512*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  if (want(0)) {
    const ORD = require('./order_check');
    const order = ORD.scripts(INDEX0);
    const d = order.indexOf('grey512-data.js'), j = order.indexOf('grey512.js'), f87 = order.indexOf('fixes487.js'), f90 = order.indexOf('fixes27590-data.js');
    const w = order.indexOf('grey512-win.js'), g = order.indexOf('gate277b.js');
    check(BASE || d > f87 && j === d + 1 && f90 > j && ORD.tail(order, j, f90), '0. grey512-data.js и grey512.js — после fixes487.js, перед fixes27590*.js', order.slice(d - 2, j + 3));
    check(BASE || w > 0 && w < g, '0. grey512-win.js — до gate277b.js');
    const raw = D('offline-assets.json'), off = JSON.parse(raw);
    check(BASE || ['grey512.js', 'grey512-data.js', 'grey512-win.js'].every(x => off.includes(x)) && JSON.stringify(off) === raw.trim() && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: три файла, одна строка, по порядку');
    check(BASE || require('./lib/ver454').cache(D('offline-worker.js'), 377), '0. кэш life-offline-317.377 или новее');
    const ta = D('tools/text_audit.py');
    check(BASE || ['LIVE_DATA', 'MARKUP_FILES'].every(n => new RegExp(n + " = \\{[^}]*'grey512-data\\.js'").test(ta)), '0. grey512-data.js — в LIVE_DATA и MARKUP_FILES');
    check(BASE || (+((D('tools/order_check.js').match(/grey512:\s*(\d+)/)||[])[1]||0) >= 512), '0. LATE.grey512 = 512');
    const src = BASE ? '' : D('grey512.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
    check(BASE || src && !/Math\.random\s*\(/.test(src.replace(/Math\.random\s*=\s*function/g, '')) && !/\(\?<[!=]/.test(src + D('grey512-data.js') + D('grey512-win.js')), '0. случайных чисел игры не бросает, без lookbehind');
    check(BASE || src && !/^(let|var) /m.test(src), '0. верхних let/var нет');
    check(BASE || /delete F\.grey512/.test(src) && /noTry351: true/.test(src) && /dec382_512\(\)/.test(src), '0. продолжение 274 снимает s.grey512; варианты — noTry351; решение 382 не берётся');
    const dd = D('director277-data.js');
    check(BASE || /pendingClass277\.grey512='answer'/.test(dd) && /\['answer',\{fn:'grey512'\}\]/.test(dd) && /\['must',\{fn:'grey512m'\}\]/.test(dd) && /freqTable277\.grey512/.test(dd) && require('./lib/ver454').dv(INDEX0, 377), '0. классы — в director277-data.js (?v поднят)');
    const cl = D('docs/CLAUDE-full.md');
    check(BASE || /512 «Серый заработок»/.test(cl.split('\n## ')[0]) && /Серый заработок с 512/.test(cl) && fs.existsSync(path.join(ROOT, 'CHANGES-512.txt')), '0. CLAUDE.md (наверху и раздел), CHANGES-512.txt');
    check(BASE || +(/name:'(\d+)'/.exec(D('launch414-data.js'))||[])[1] >= 512 && /\['512','Серый заработок'/.test(D('ui453-data.js')), '0. build414 и «Что нового»');
    const out = require('child_process').spawnSync('python3', ['tools/text_audit.py'], { cwd: ROOT });
    check(out.status === 0 && !/grey512/.test(String(out.stdout)), '0. text_audit — выход 0, grey512 без замечаний', String(out.stdout).split('\n').filter(l => /grey512/.test(l)).slice(0, 5));
  }

  const browser = [1, 2, 3, 4, 5, 6, 7].some(want) ? await chromium.launch() : null;
  const prep = () => {
    __month(); __grow(30);
    s.job = null; s.workHours = null; s.cash = Math.max(1000, s.cash);
    const g = __kin('Знакомый', 'm', 34, { bond: 50 }); g.city18 = residenceCity(); g.country = s.country;
    window.__giver = g;
    window.__offer = (kind = 'env') => { s.pending = [{ type: 'grey512', k: 'offer', n: g.id, kind, why: 'idle', t: s.clock.ticks }]; __room(); resolvePending(); return __title(); };
  };
  const PREP = '(' + prep.toString() + ')';
  try {
    if (want(1)) {
      const run = async index => {
        const { pg, ctx, errors } = await page(browser, { on: false, index, seed: 5121, country: 'ru', age: '18' });
        const r = await ev(pg, () => { delete s.savedAt; s.cash = 100; for (let i = 0; i < 36; i++) __month(); render(); try { financeMenu(); __close(); } catch (e) {} delete s.savedAt; return { snap: SNAP(), z: !!s.grey512 }; });
        await ctx.close(); return { r, errors };
      };
      const a = await run(INDEX0), b = await run(NOX);
      let dd = '';
      if (a.r && b.r && a.r.snap !== b.r.snap) { const { pg, ctx } = await page(browser, { on: false }); dd = await ev(pg, ([A, B]) => __diff(A, B), [a.r.snap, b.r.snap]); await ctx.close(); }
      check(!BASE && a.r && b.r && !a.r.error && a.r.snap === b.r.snap && a.r.z === false, '1. без window.__grey512On: Россия с 18 лет, 36 месяцев — s побайтово как без файлов 512', dd || a.r);
      check(a.errors.length === 0 && b.errors.length === 0, '1. ошибок страницы нет', [...a.errors, ...b.errors].slice(0, 3));
    }

    if (want(2) || want(3)) {
      const { pg, ctx, errors } = await page(browser, { seed: 5122, age: '18', gender: 'm' });
      const r = await ev(pg, (prepS) => {
        if (typeof openWin512 !== 'function') return { none: true };
        eval(prepS)();
        const out = {};
        // 382: решение героя не берётся.
        D382.dec++; try { take512({ kind: 'env', t: s.clock.ticks, n: __giver.id }, false, .1); } finally { D382.dec--; }
        out.dec382 = !!cur512();
        out.title = __offer('env'); out.labels = __labels(); out.text = __modal();
        out.noTry = (s.pending[0] && typeof lastOpts !== 'undefined') ? null : true;
        const b = __btnOf(/^Взяться/); out.hasTake = !!b; if (b) b.click();
        const e = cur512(); out.e = e ? { k: e.k, h: e.h, p: e.p, pay: e.pay, end: e.end, t0: e.t0 } : null;
        out.hint = (out.labels || []).join(' | ');
        out.F = forecast27514(7).map(x => Math.round(x.cash));
        out.line = at27514(1, () => (lines27514().inc.find(x => x.id === 'grey512') || {}).v || 0);
        out.mb = monthlyBudget().grey512 || 0;
        quiet282++; try { out.mbQ = monthlyBudget().grey512 || 0; } finally { quiet282--; }
        out.sched = schedule23().grey512 || 0; out.week = (week276().lines || []).find(l => l.key === 'grey512')?.label || '';
        const tax0 = JSON.stringify(s.tax266 || null);
        const facts = [];
        for (let k = 0; k < 7; k++) { __month(); facts.push(Math.round(s.cash)); }
        out.facts = facts; out.diff = out.F.map((v, i) => v - facts[i]);
        out.tax = JSON.stringify(s.tax266 || null) === tax0 || !(s.tax266?.business > 0);
        out.hist = s.grey512.hist.map(h => [h.k, h.caught, h.got]);
        out.rec = s.log.slice(0, 40).map(e => e.title).filter(t => /Серый заработок|Дело закончено|Чуть не попались|Вскрылось/.test(t));
        // «Отказаться» и «больше не звать».
        __offer('resale'); const n = __btnOf(/^Отказаться и больше/); if (n) n.click();
        out.never = s.grey512.never;
        out.bad = __bad(); out.err = window.__err512 || null;
        return out;
      }, PREP);
      if (!r || r.none || r.error) check(false, '2–3. предложение и деньги', r);
      else {
        check(!r.dec382, '2. решение героя 382 дело не начинает', r);
        check(/^Разговор наедине · /.test(r.title) && r.labels.some(l => /^Взяться · работа без договора/.test(l)) && /попадётесь — \d+%/.test(r.text) && r.labels.some(l => /^Отказаться$/.test(l)) && r.labels.some(l => /больше не звать/.test(l)), '2. окно: «Взяться · … · попадётесь — N%», «Отказаться», «больше не звать»', [r.title, r.labels, r.text.slice(0, 400)]);
        check(r.e && r.e.k === 'env' && r.e.h === 20 && r.e.p > 0, '2. дело началось: работа без договора, 20 ч/нед.', r.e);
        check(r.diff.every(x => Math.abs(x) <= 1), '3. прогноз 7 месяцев (через конец дела) = факт', { F: r.F, facts: r.facts, line: r.line });
        check(r.line > 0 && r.mb === r.line && r.mbQ === 0, '3. строка «Серый заработок»; monthlyBudget видит, банк (quiet282) — нет', [r.line, r.mb, r.mbQ]);
        check(r.tax, '3. в базу налога 266 не идёт');
        check(r.sched === 20 && /^Серый заработок · /.test(r.week), '3. неделя: «Серый заработок · …» 20 ч', [r.sched, r.week]);
        check(r.hist.length === 1 && r.rec.length >= 2, '3. дело закончилось записью', [r.hist, r.rec]);
        check(r.never === true, '2. «больше не звать» — предложений больше не будет');
        check(!r.bad.length && !r.err, '3. NaN нет, ошибок 512 нет', [r.bad, r.err]);
      }
      check(!errors.length, '2–3. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(4)) {
      const { pg, ctx, errors } = await page(browser, { seed: 5124, age: '18', gender: 'f' });
      const r = await ev(pg, (prepS) => {
        if (typeof openWin512 !== 'function') return { none: true };
        eval(prepS)();
        const out = {};
        __offer('resale'); const b = __btnOf(/^Взяться/); if (b) b.click(); __close();
        const e = cur512(); if (!e) return { noE: true };
        __month(); const c1 = s.cash;
        menu512(); out.mlabels = __labels(); const q = __btnOf(/^Выйти сейчас/); if (q) q.click(); __close();
        out.F = forecast27514(3).map(x => Math.round(x.cash));
        out.line = at27514(1, () => (lines27514().inc.find(x => x.id === 'grey512') || {}).v || 0);
        const f = []; for (let k = 0; k < 3; k++) { __month(); f.push(Math.round(s.cash)); }
        out.diff = out.F.map((v, i) => v - f[i]); out.cur = !!cur512();
        out.quitRec = s.log.some(x => /^Вышли из дела/.test(x.title));
        // Попались: полное дело с броском «попались».
        s.grey512.next = 1e9; s.grey512.never = false;
        start512(__giver.id, 'papers', true, .01, .2);
        const h0 = s.grey512.heat;
        for (let k = 0; k < 3; k++) __month();
        out.caught = s.log.some(x => /^Вскрылось · Бумаги/.test(x.title)); out.heat = [h0, s.grey512.heat];
        out.bad = __bad(); out.err = window.__err512 || null;
        return out;
      }, PREP);
      if (!r || r.none || r.error || r.noE) check(false, '4. выход и поимка', r);
      else {
        check(r.mlabels.some(l => /^Выйти сейчас/.test(l)) && r.quitRec && !r.cur, '4. «Выйти сейчас» в «Серый заработок»: дело кончилось записью', r);
        check(r.line === 0 && r.diff.every(x => Math.abs(x) <= 1), '4. после выхода денег нет; прогноз = факт', r);
        check(r.caught && r.heat[1] > r.heat[0] - .02, '4. попались — «Вскрылось», подозрение растёт', r);
        check(!r.bad.length && !r.err, '4. NaN нет', [r.bad, r.err]);
      }
      check(!errors.length, '4. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(5)) {
      const { pg, ctx, errors } = await page(browser, { seed: 5125, age: '18', gender: 'm' });
      const r = await ev(pg, (prepS) => {
        if (typeof openWin512 !== 'function') return { none: true };
        eval(prepS)();
        const out = {};
        const P = __kin('Партнер', 'f', 30, { bond: 85 }); P.cohabit = true; P.inner = Object.assign(P.inner || {}, { trust: 80, affection: 80, strain: 5 });
        s.housing.occupant = s.housing.occupant || null;
        __offer('cash'); const b = __btnOf(/^Взяться/); if (b) b.click(); __close();
        out.e = !!cur512();
        let ult = null;
        for (let k = 0; k < 4 && !ult; k++) { __month(true); if (s.pending[0]?.type === 'grey512' && s.pending[0].k === 'ult') ult = s.pending[0]; else { s.pending = []; if ($('#modal').open) closeModal(); } }
        out.knows = s.grey512.kn[P.id] != null;
        out.ult = !!ult;
        if (ult) {
          if (!$('#modal').open) { __room(); resolvePending(); }
          out.title = __title(); out.labels = __labels(); out.text = __modal();
          const lp = leaveP512(P), key = '512|leave|' + P.id + '|mine|' + s.clock.ticks, want = roll436(key) < lp;
          const m = __btnOf(/^Это моё дело/); if (m) m.click();
          out.mine = [lp, want, P.role];
        }
        out.bad = __bad(); out.err = window.__err512 || null;
        return out;
      }, PREP);
      if (!r || r.none || r.error) check(false, '5. кто знает', r);
      else {
        check(r.e && r.knows && r.ult, '5. партнёр, с которым живёте, узнаёт (мера 460) — окно ультиматума', r);
        check(/^Или это, или я · /.test(r.title || '') && r.labels.some(l => /^Выйти из дела/.test(l)) && r.labels.some(l => /^Пообещать закончить/.test(l)) && /уйдёт — \d+%/.test(r.text || ''), '5. окно: выйти, пообещать, «это моё дело · уйдёт — N%»', [r.title, r.labels]);
        check(r.mine && (r.mine[1] ? r.mine[2] === 'Бывший партнер' : r.mine[2] === 'Партнер'), '5. «уйдёт — N%» = исход', r.mine);
        check(!r.bad.length && !r.err, '5. NaN нет', [r.bad, r.err]);
      }
      check(!errors.length, '5. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(6)) {
      const { pg, ctx, errors } = await page(browser, { seed: 5126, age: '18', gender: 'm' });
      const r = await ev(pg, (prepS) => {
        if (typeof openWin512 !== 'function') return { none: true };
        eval(prepS)();
        let offers = 0, took = 0;
        cfg512.offer.p = .3;
        for (let k = 0; k < 60; k++) {
          s.cash = Math.min(s.cash, 500);
          __month(true);
          if (s.pending[0]?.type === 'grey512') { offers++; __room(); if (!$('#modal').open) resolvePending(); const b = __btnOf(/^Взяться|^Остаться/); if (b && took < 3) { b.click(); took++; } else { const n = __btnOf(/^Отказаться$|^Хватит|^Выйти из дела/); if (n) n.click(); } }
          s.pending = []; if ($('#modal').open) closeModal();
        }
        return { offers, took, hist: s.grey512?.hist?.length || 0, bad: __bad(), err: window.__err512 || null };
      }, PREP);
      if (!r || r.none || r.error) check(false, '6. жизнь', r);
      else {
        check(r.offers > 0 && r.took > 0 && r.hist > 0, '6. предложение приходит само, дела идут и кончаются', r);
        check(!r.bad.length && !r.err, '6. 60 месяцев: NaN нет, ошибок 512 нет', r);
      }
      check(!errors.length, '6. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }
    if (want(7)) {
      const { pg, ctx, errors } = await page(browser, { seed: 5127, age: '18', gender: 'f' });
      const r = await ev(pg, (prepS) => {
        if (typeof openWin512 !== 'function') return { none: true };
        eval(prepS)();
        const out = {};
        out.titles = [T512.rec.keptT, T512.rec.ultT];
        // «Ещё полгода»: одна запись.
        s.grey512 = null; start512(__giver.id, 'env', false, .99, .07);
        for (let k = 0; k < 8 && !s.pending.some(x => x.type === 'grey512' && x.k === 'renew'); k++) { __month(true); if (!s.pending.some(x => x.type === 'grey512' && x.k === 'renew')) { s.pending = []; if ($('#modal').open) closeModal(); } }
        out.renewQ = s.pending.some(x => x.type === 'grey512' && x.k === 'renew');
        if (out.renewQ) { s.pending = s.pending.filter(x => x.type === 'grey512'); __room(); if (!$('#modal').open) resolvePending(); const n0 = s.log.length; const b = __btnOf(/^Остаться/); if (b) b.click(); const add = s.log.slice(0, s.log.length - n0).map(e => e.title); out.renewRec = add; }
        __close();
        // «Догадывается»: две близкие подруги узнают в один месяц — запись одна.
        const f1 = __kin('Друг', 'f', 30, { bond: 90 }), f2 = __kin('Друг', 'f', 31, { bond: 90 });
        for (const f of [f1, f2]) { f.inner = Object.assign(f.inner || {}, { trust: 90, affection: 90 }); f.city18 = residenceCity(); f.country = s.country; }
        s.grey512.since = s.clock.ticks - 60; s.grey512.last = null; s.grey512.kn = {};
        const n1 = s.log.length; const keep = knows512; knows512 = p => p === f1 || p === f2;
        try { knowMonth512(s.clock.ticks); } finally { knows512 = keep; }
        out.sus = s.log.slice(0, s.log.length - n1).filter(e => /^Догадывается · /.test(e.title)).length;
        out.kn = [s.grey512.kn[f1.id] != null, s.grey512.kn[f2.id] != null];
        // Очередь не пуста — предложения нет; пуста — есть.
        const h0 = h512; h512 = () => 0; s.grey512.cur = null; s.grey512.never = false; s.grey512.next = 0; s.job = null; s.cash = 10;
        try { s.pending = [{ type: 'test512' }]; offerMonth512(s.clock.ticks); out.busy = s.pending.some(x => x.type === 'grey512'); s.pending = []; s.grey512.next = 0; offerMonth512(s.clock.ticks); out.free = s.pending.some(x => x.type === 'grey512'); s.pending = []; } finally { h512 = h0; }
        out.bad = __bad(); out.err = window.__err512 || null;
        return out;
      }, PREP);
      if (!r || r.none || r.error) check(false, '7. проверка', r);
      else {
        check(!r.titles.some(t => /^(Слово сдержано|Ультиматум) · /.test(t)), '7. заголовки не совпадают с записями 275.85 и 275.86', r.titles);
        check(r.renewQ && (r.renewRec || []).filter(t => /^Ещё полгода · /.test(t)).length === 1 && !(r.renewRec || []).some(t => /^Серый заработок · /.test(t)), '7. «Ещё полгода» — одна запись', r);
        check(r.sus === 1 && r.kn[0] && r.kn[1], '7. «Догадывается» — одна запись в месяц, узнали обе', [r.sus, r.kn]);
        check(r.busy === false && r.free === true, '7. при непустой очереди предложение ждёт', [r.busy, r.free]);
        check(!r.bad.length && !r.err, '7. NaN нет', [r.bad, r.err]);
      }
      check(!errors.length, '7. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }
  } finally { if (browser) await browser.close(); }
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
