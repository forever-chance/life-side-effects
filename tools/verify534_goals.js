// Проверки сборки 534 «Цели: пенсия и помощь близким» (goals534-data.js, goals534.js).
//   node tools/verify534_goals.js            — с индексом цен 294
//   INF=off node tools/verify534_goals.js    — без индекса
//   BASE=1 — index.html без файлов 534: проверки нового поведения падают.  ONLY=0,1,… — разделы.
//  0. Подключение, кэш, build414, order_check, text_audit, «Что нового», без Math.random и верхних let/var.
//  1. «На пенсию» в окне «Накопить сумму» 314: сумма, срок до пенсии, расчёт не пишет в s; цель ставится и сбывается.
//  2. «Помочь · Имя»: виды, цель, подарок кнопкой (со счёта человеку в кошелёк), переводы 457 в счёт цели, цель сбывается.
//  3. Окно «Цели» — кнопка «Поставить свою цель · Помочь близким»; шаги целей ведут в свои окна.
//  4. Без window.__goals534On — s побайтово как без файлов 534 (12 мес.); с ним — 12 мес. без NaN и ошибок.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = D('index.html');
const INDEXB = INDEX0.replace(/<script src="goals534(-data)?\.js[^"]*"><\/script>/g, '');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEXB : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 900) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'ru', seed = 534, gender = 'f', on = true, index = INDEX, flags = [], keepSave = false, startAge = 18 } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(([on, flags]) => { for (const f of flags) window[f] = 1; if (on) window.__goals534On = 1; }, [on, flags]);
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
  await pg.evaluate(() => { try { localStorage.clear(); } catch (e) {} s = null; intro(); });
  // 531 по проверке: startAge — аргументом (раньше в браузер уходило String(startAge) элемента #startAge — «[object …]»,
  // и все страницы рождались с нуля лет); в «Начале жизни» только 0 и 18.
  await pg.evaluate(([country, gender, age]) => {
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', age); set('gender', gender); set('name', ''); set('familyOrigin17', 'local');
  }, [country, gender, startAge >= 18 ? '18' : '0']);
  // 531 по проверке (как 478, 507, 508): зерно, «Родиться» и остановка часов — одним вызовом. Между отдельными вызовами
  // таймеры и их микрозадачи сдвигали счётчик Date.now — под нагрузкой раздел 10 мигал.
  await pg.evaluate(([sd, at]) => {
    window.__detBirth(sd, at);
    start();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    window.__detAfter();
  }, [seed, det.T0 + (seed % 1000) * 86400000]);
  await pg.evaluate(k => {
    s.pending = []; s.clock.running = false;
    if (!k) { window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {}; }
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; g.held = []; } if (s.director277) { s.director277.y = null; s.director277.sk = []; } };
    window.__month = keep => { if (!keep) __close(); s.clock.running = false; __room(); advanceMonth(); if ($('#modal').open) closeModal(); if (!keep) s.pending = []; if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if ($('#modal').open) closeModal(); if (!keep) s.pending = []; } };
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' || k === 'savedAt' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
    window.__adult = (a = 40) => { const d = a - s.age; s.age = a; s.birthYear -= d; s.health = 90; s.mood = 60; s.clock.fatigue = 10; s.illness = null; try { thought277.auto.base = 0; } catch (e) {} };
  }, keepSave);
  return { pg, ctx, errors };
}

(async () => {
  if (want(0)) {
    const ORD = require('./order_check');
    const order = ORD.scripts(INDEX0), a = order.indexOf('fixes531.js'), d = order.indexOf('goals534-data.js'), j = order.indexOf('goals534.js'), f90 = order.indexOf('fixes27590-data.js');
    check(BASE || d > a && j === d + 1 && f90 > j && ORD.tail(order, j, f90), '0. goals534-data.js и goals534.js — после fixes531, перед fixes27590*.js', order.slice(d - 2, j + 2));
    const raw = D('offline-assets.json'), off = JSON.parse(raw);
    check(BASE || ['goals534.js', 'goals534-data.js'].every(x => off.includes(x)) && JSON.stringify(off) === raw && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: два файла, одна строка, по порядку');
    const ver = require('./lib/ver454');
    const cache = +(/life-offline-317\.(\d+)/.exec(D('offline-worker.js')) || [0, 0])[1];
    check(BASE || ver.cache(D('offline-worker.js'), 402), '0. кэш life-offline-317.402 или новее', cache);
    const b414 = /const build414=\{name:'(\d+)',title:'([^']*)',cache:'317\.(\d+)'\}/.exec(D('launch414-data.js'));
    check(BASE || b414 && +b414[1] >= 534 && +b414[3] === cache, '0. build414 — сборка 534 и новее, кэш как у offline-worker.js', b414 && b414[0]);
    check(BASE || new RegExp('director277-data\\.js\\?v=317\\.' + cache + '"').test(INDEX0), '0. director277-data.js — ?v по номеру кэша');
    check(BASE || /\['534','Цели: пенсия и помощь близким',/.test(D('ui453-data.js')), '0. «Что нового» 453: строка 534');
    check(BASE || /LIVE_DATA = \{[^}]*'goals534-data\.js'/.test(D('tools/text_audit.py')), '0. goals534-data.js — в LIVE_DATA text_audit');
    check(BASE || /goals534:\s*534/.test(D('tools/order_check.js')), '0. order_check: LATE.goals534');
    const src = BASE ? '' : ['goals534.js', 'goals534-data.js'].map(f => D(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')).join('\n');
    check(BASE || src && !/Math\.random\s*\(/.test(src) && !/^(let|var)\s/m.test(src) && !/\(\?<[!=]/.test(src), '0. без вызовов Math.random, верхних let/var и lookbehind');
    check(BASE || fs.existsSync(path.join(ROOT, 'CHANGES-534.txt')) && fs.existsSync(path.join(ROOT, 'docs/handoff/claude-534.md')), '0. CHANGES-534.txt и docs/handoff/claude-534.md');
  }

  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без файлов 534' : 'код: файлы 534') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 1. На пенсию ----------
    if (want(1)) {
      const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 5341 });
      const r = await ev(pg, () => {
        __adult(35);
        for (let i = 0; i < 3; i++) __month();
        const job0 = s.job;
        if (!s.job) s.job = { title: 'Бухгалтер', professionId: 'accountant', salary: c().wage * 1.1, tenure: 1, workplace: { country: s.country, city: residenceCity() } };
        const out = {};
        s.cash = 1000;
        const snap0 = SNAP(), pen0 = s.pension283;
        const opts = options314();
        const o = opts.find(x => x.what === 'pension');
        out.o = o ? { amt: o.amt, why: o.why, hint: o.hint, left: o.left, full: o.full } : null;
        out.pure = SNAP() === snap0 && s.pension283 === pen0;
        const est = pension534(), stNow = pensionCalc283({ early: false, cut: 0 }).amount;
        out.est = est; out.now = stNow;
        out.cash0 = s.cash;
        if (o) { termMenu314(o); out.term = $('#modal').open && /На пенсию ·/.test($('#modal').textContent); out.termBtn = [...$('#modal').querySelectorAll('button')].some(b => /До пенсии ·/i.test(b.textContent)); closeModal(); }
        const ok = o && setSave314(o, o.left);
        const g = active296().find(x => x.key === 'save:pension');
        out.goal = g ? { until: g.until - g.t, word: word296(g.kind, g.ctx, 'goal'), name: name296(g), step: step296(g).label } : null;
        out.cashSame = s.cash === out.cash0;
        if (g) { step296(g).fn(); out.stepWin = $('#modal').open && [...$('#modal').querySelectorAll('button')].some(b => /Вложения/i.test(b.textContent)); closeModal(); }
        // Сбывается: денег достаточно (работа была только для оценки пенсии).
        s.job = null;
        s.cash += (o ? o.amt : 0) * 2;
        __month();
        out.closed = ((s.goals296 || {}).closed || []).concat((s.goals296 || {}).list || []).find(x => x.key === 'save:pension')?.status;
        out.rec = s.log.slice(0, 20).some(e => /Цель достигнута · На пенсию/.test(e.title));
        out.bad = __bad();
        return out;
      });
      check(r.o && r.o.amt > 0 && !r.o.why && r.o.left > 12, '1. «На пенсию» — вариант 314 с суммой и сроком до пенсии', r);
      check(r.pure === true, '1. расчёт суммы ничего не пишет в s (s.pension283 возвращается)', r);
      check(r.est && r.est.work === true && r.est.amount >= r.now, '1. пенсия на пенсионный возраст — с месяцами до пенсии на нынешней работе', r);
      check(r.term && r.termBtn, '1. окно срока — одна кнопка «До пенсии · …»', r);
      check(r.goal && r.goal.until === r.o.left && /Накоплено/.test(r.goal.word) && /пенси/i.test(r.goal.step) && r.cashSame, '1. цель стоит до пенсии, «Накоплено N из M», ничего не списала', r);
      check(r.stepWin === true, '1. шаг к цели — окно с «Вложения»', r);
      check(r.closed && r.closed !== 'active' && r.rec, '1. денег хватает — цель достигнута, запись', r);
      check(!r.bad?.length && !errors.length, '1. без NaN и ошибок', [r.bad, errors]);
      await ctx.close();
    }
    // ---------- 2. Помочь близким ----------
    if (want(2)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 5342 });
      const r = await ev(pg, () => {
        __adult(40);
        const out = {};
        const mom = s.people.find(p => p.role === 'Мать' && p.alive !== false) || s.people.find(p => p.role === 'Отец' && p.alive !== false);
        if (!mom) return { none: 1 };
        mom.alive = true;
        out.cands = cands534().map(p => p.id).includes(mom.id);
        const snap0 = SNAP();
        const kinds = helpKinds534(mom);
        out.pure = SNAP() === snap0;
        out.kinds = kinds.map(k => ({ k: k.k, amt: k.amt, why: k.why || '' }));
        const mon = kinds.find(k => k.k === 'month');
        s.cash = mon.amt * 3;
        const cash0 = s.cash;
        out.set = setHelp534(mom.id, mon, 12);
        const g = active296().find(x => x.key === 'help534:' + mom.id);
        out.goal = g ? { name: name296(g), word: word296(g.kind, g.ctx, 'goal'), until: g.until - g.t } : null;
        out.cashSame = s.cash === cash0;
        out.dup = why296('help534', { pid: mom.id });
        const half = Math.round(mon.amt / 2), w0 = mom.privateCash || 0;
        out.give = give534(g.id, half);
        out.cashAfter = cash0 - s.cash; out.wallet = (mom.privateCash || 0) - w0; out.given = g.ctx.given;
        out.rec = s.log.slice(0, 5).some(e => /^Помогли деньгами · /.test(e.title));
        // Переводы домой 457 — в счёт цели.
        s.work457 = s.work457 || {}; s.work457.rm = [{ id: mom.id, cc: s.country, amt: 100, tot: 0, t0: 0 }];
        const keep = B534.charge457;
        B534.charge457 = function () { s.work457.rm[0].tot += 300; };
        charge457();
        B534.charge457 = keep;
        out.given2 = g.ctx.given;
        s.work457.rm = [];
        giveMenu534(g.id);
        out.giveWin = $('#modal').open && [...$('#modal').querySelectorAll('button')].some(b => /Отдать всё, что осталось/i.test(b.textContent));
        closeModal();
        const left = Math.ceil(needHelp534(g).need - needHelp534(g).given);
        give534(g.id, left + Math.ceil(needHelp534(g).need * 0.2));
        __month();
        out.closed = ((s.goals296 || {}).closed || []).concat(s.goals296.list || []).find(x => x.key === 'help534:' + mom.id)?.status;
        out.done = s.log.slice(0, 30).some(e => /Цель достигнута · Помочь · /.test(e.title));
        out.bad = __bad();
        return out;
      });
      check(r.cands && r.pure === true, '2. мама — среди кандидатов; расчёт видов ничего не пишет', r);
      check(r.kinds && r.kinds.find(k => k.k === 'month')?.amt > 0 && r.kinds.length === 3, '2. три вида: первый взнос, помощь на жизнь, долг', r);
      check(r.set && r.goal && /^Помочь · /.test(r.goal.name) && /Отдали/.test(r.goal.word) && r.goal.until === 12 && r.cashSame, '2. цель «Помочь · Имя» стоит, ничего не списала', r);
      check(r.dup && r.dup.length > 0, '2. вторая такая цель — серая', r);
      check(r.give && r.cashAfter === Math.round(r.kinds.find(k => k.k === 'month').amt / 2) && r.wallet > 0 && r.given > 0 && r.rec, '2. «Отдать» — со счёта человеку в кошелёк, в счёт цели, запись', r);
      check(r.given2 - r.given === 300, '2. переводы домой 457 этому человеку — в счёт цели', r);
      check(r.giveWin === true, '2. окно «Помочь · Имя» — «Отдать всё, что осталось»', r);
      check(r.closed && r.closed !== 'active' && r.done, '2. отдали всё — цель достигнута', r);
      check(!r.bad?.length && !errors.length, '2. без NaN и ошибок', [r.bad, errors]);
      await ctx.close();
    }
    // ---------- 3. Окно «Цели» ----------
    if (want(3)) {
      const { pg, ctx, errors } = await page(browser, { country: 'es', seed: 5343 });
      const r = await ev(pg, () => {
        __adult(30);
        const snap0 = SNAP();
        goalsMenu296();
        const t = $('#modal').open ? [...$('#modal').querySelectorAll('button')].map(b => b.textContent).join(' | ') : '';
        closeModal();
        return { help: /Помочь близким/i.test(t), save: /Накопить сумму/i.test(t) };
      });
      check(r.help && r.save, '3. окно «Цели» — «Поставить свою цель · Помочь близким» рядом с «Накопить сумму»', r);
      check(!errors.length, '3. без ошибок', errors);
      await ctx.close();
    }
    // ---------- 4. Без флага — побайтово ----------
    if (want(4)) {
      const run = async (index, on) => {
        const { pg, ctx, errors } = await page(browser, { index, on, seed: 5344, startAge: 18 });
        const r = await ev(pg, () => { for (let i = 0; i < 12; i++) __month(); try { goalsMenu296(); closeModal(); } catch (e) {} return { s: SNAP(), bad: __bad() }; });
        await ctx.close(); return { ...r, errors };
      };
      const A = await run(INDEX0, false), B = await run(INDEXB, false), C = await run(INDEX0, true);
      check(!BASE && typeof A.s === 'string' && A.s === B.s, '4. без window.__goals534On — s побайтово как без файлов 534', A.s && B.s ? (() => { let i = 0; while (i < A.s.length && A.s[i] === B.s[i]) i++; return [A.s.length, B.s.length, A.s.slice(Math.max(0, i - 200), i + 200), B.s.slice(Math.max(0, i - 200), i + 200)]; })() : [A.error, B.error]);
      check(typeof C.s === 'string' && !C.bad.length && !C.errors.length, '4. с флагом — 12 мес. без NaN и ошибок', [C.bad, C.errors, C.error]);
    }
  } finally {
    await browser.close();
  }
  console.log('\n' + pass + '/' + (pass + fail));
  process.exit(fail ? 1 : 0);
})();
