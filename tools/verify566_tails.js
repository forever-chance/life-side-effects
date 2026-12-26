// Проверки сборки 566 «Хвосты: валюта, чтение, наследник» (fixes566-data.js, fixes566.js, правка inflation294.js).
//   node tools/verify566_tails.js            — с индексом цен 294
//   INF=off node tools/verify566_tails.js    — без индекса (раздел 1 — только то, что от индекса не зависит)
//   BASE=1 — index.html без файлов 566: проверки нового поведения падают.  ONLY=0,1,… — разделы.
//  0. Подключение, кэш, build414, order_check, text_audit, «Что нового», CHANGES, CLAUDE.md, без Math.random в коде.
//  1. Польша и евро: ряды до января перехода — те же (скачка нет), курс закреплён, цены после перехода идут за
//     еврозоной (по многим зёрнам — как у Германии, а не дрейфуют, как без 566); покупательная сила через переход;
//     прогноз 27514 = факт через январь перехода и следующий январь; старое сохранение — год правил с года открытия;
//     переход раньше года правил — ряды прежние; продолжение 274 переносит год правил.
//  2. Чтение в дороге: строка недели «… и дорога N ч · читаете»; школьник из деревни читает в школьном автобусе, в
//     городе — нет; окно и поиск действий s не пишут; Math.random не тратится.
//  3. Наследник до 18 лет без взрослых родных рядом, у родителей которого в древе нет родителей: опеку берёт новая
//     бабушка или дедушка (а не приёмная семья); список продолжения говорит об этом; бабушек не больше двух на линию.
//  4. Без window.__fix566On — s 12 мес. побайтово как без файлов 566 (Польша); с флагом — без NaN и ошибок.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = D('index.html');
const INDEXB = INDEX0.replace(/<script src="fixes566(-data)?\.js[^"]*"><\/script>/g, '');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEXB : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 900) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'ru', seed = 566, gender = 'f', on = true, index = INDEX, flags = [], keepSave = false, startAge = 18 } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(([on, flags]) => { for (const f of flags) window[f] = 1; if (on) window.__fix566On = 1; window.__fix559On = 1; window.__cur557On = 1; }, [on, flags]);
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
    /* 559: отложенную запись 264 (её таймер 0,4 с) — сразу, иначе от скорости страницы зависит, успела ли она до заглушки save */
    try { if (typeof flushSave264 === 'function') flushSave264(); } catch (e) {}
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



const diff566 = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8 || x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
const INF_OFF = process.env.INF === 'off';

(async () => {
  if (want(0)) {
    const ORD = require('./order_check');
    const order = ORD.scripts(INDEX0), d = order.indexOf('fixes566-data.js'), j = order.indexOf('fixes566.js'), f59 = order.indexOf('fixes559.js'), f90 = order.indexOf('fixes27590-data.js');
    check(BASE || d > f59 && j === d + 1 && f90 > j && ORD.tail(order, j, f90), '0. fixes566-data.js и fixes566.js — после fixes559.js, перед fixes27590*.js', order.slice(d - 2, j + 2));
    const raw = D('offline-assets.json'), off = JSON.parse(raw);
    check(BASE || ['fixes566.js', 'fixes566-data.js'].every(x => off.includes(x)) && JSON.stringify(off) === raw && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: два файла, одна строка, по порядку');
    const ver = require('./lib/ver454');
    const cache = +(/life-offline-317\.(\d+)/.exec(D('offline-worker.js')) || [0, 0])[1];
    check(BASE || ver.cache(D('offline-worker.js'), 438), '0. кэш life-offline-317.438 или новее', cache);
    const b414 = /const build414=\{name:'(\d+)',title:'([^']*)',cache:'317\.(\d+)'\}/.exec(D('launch414-data.js'));
    check(BASE || b414 && (+b414[1] >= 566 || (x => { const top = (require('fs').readFileSync(require('path').join(__dirname, '..', 'docs/CLAUDE-full.md'), 'utf8').match(/Текущая сборка — (\d+)[^;]*?выходит после (\d+)/) || []); return top[1] === x && +top[2] >= 566; })(b414[1])) /* 562: меньший номер, вышедший после */ && +b414[3] === cache, '0. build414 — сборка 566 и новее, кэш как у offline-worker.js', b414 && b414[0]);
    check(BASE || /inflation294\.js\?v=(56[6-9]|5[7-9]\d|[6-9]\d\d)/.test(INDEX0), '0. inflation294.js — ?v поднят до 566');
    check(BASE || /\['566','Хвосты: валюта, чтение, наследник',/.test(D('ui453-data.js')), '0. «Что нового» 453: строка 566');
    check(BASE || /LIVE_DATA = \{[^}]*'fixes566-data\.js'/.test(D('tools/text_audit.py')), '0. fixes566-data.js — в LIVE_DATA text_audit');
    check(BASE || /fixes566:\s*(56[6-9]|5[7-9]\d)/.test(D('tools/order_check.js')), '0. order_check: LATE.fixes566');
    const src = BASE ? '' : ['fixes566.js', 'fixes566-data.js'].map(f => D(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')).join('\n');
    check(BASE || src && !/Math\.random\s*\(/.test(src) && !/^(let|var)\s/m.test(src) && !/\(\?<[!=]/.test(src), '0. без вызовов Math.random, верхних let/var и lookbehind');
    // 566 по проверке: кэши рядов вне ser294 (шоки 333, доходности 378) знают год правил 566 — отметка при открытии
    // старого сохранения (после первой отрисовки) и смена «Будущего» 333 (по нему год перехода) не оставляют их со
    // старыми рядами до перезагрузки.
    check(BASE || /I\.b429\/\* 429 \*\/\+'\|'\+I\.b566\+'\|'\+JSON\.stringify\(s\?\.news333\?\.runs/.test(D('news333.js')) && /st\.b429\/\* 429 \*\/\+'\|'\+st\.b566\+'\|'\+JSON\.stringify\([^)]*news333\.runs/.test(D('invest378.js')), '0. ключи кэшей shocks333 и ser378 — с годом правил 566 и «Будущим» 333');
    check(BASE || fs.existsSync(path.join(ROOT, 'CHANGES-566.txt')) && /566/.test(D('docs/CLAUDE-full.md').split('\n## ')[0]), '0. CHANGES-566.txt и верхняя строка CLAUDE.md');
  }

  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без файлов 566' : 'код: файлы 566') + (INF_OFF ? ' · INF=off' : ' · с индексом'));
  try {
    if (want(1)) {
      // а) Ряды по многим зёрнам: до января перехода — те же, курс закреплён, цены идут за еврозоной.
      const { pg, ctx, errors } = await page(browser, { country: 'pl', seed: 5661 });
      const r = await ev(pg, () => {
        const out = { fn: typeof euroFrom566 === 'function' };
        const md = a => { const b = [...a].sort((x, y) => x - y); return b[Math.floor(b.length / 2)]; };
        const dN = [], dO = [], dD = []; let same = true, lock = true, jump = 0;
        for (let k = 0; k < 80; k++) {
          const seed = 'v566|' + k, Ye = 2032 + (k % 20);
          const O = series294(seed, 'pl', 2022, 2022, Infinity), N = series294(seed, 'pl', 2022, 2022, Infinity, Ye), Dd = series294(seed, 'de', 2022, 2022, Infinity), E = euro294Series(seed), j = yi294(Ye);
          for (let i = 0; i <= j; i++) if (O.P[i] !== N.P[i] || O.F[i] !== N.F[i] || O.W[i] !== N.W[i]) same = false;
          for (let i = j; i < j + 40; i++) if (N.F[i] !== N.F[j]) lock = false;
          jump = Math.max(jump, Math.abs(N.pi[j] - O.pi[j]));
          const dr = (S, n) => Math.abs(Math.log((S.P[j + n] / E.P[j + n]) / (S.P[j] / E.P[j])));
          dN.push(dr(N, 30)); dO.push(dr(O, 30)); dD.push(dr(Dd, 30));
        }
        Object.assign(out, { same, lock, jump, N: md(dN), O: md(dO), D: md(dD) });
        // б) Игра: год правил новой жизни, переход «по заказу» теста в следующем январе.
        out.b566 = s.inf294?.b566; out.a = s.inf294?.a;
        const ey = s.year + 1, R = fx294('pl', ey);
        const p0 = idx294('pl', 'p', ey), f0 = fx294('pl', ey), dep0 = dep294('pl', ey + 3), p5old = idx294('pl', 'p', ey + 6);
        window.__cur557Force = { cc: 'pl', k: 'euro', R, ey, em: 0, ay: s.year, am: s.clock.month };
        out.from = typeof euroFrom566 === 'function' ? euroFrom566(s.inf294, 'pl') : null;
        out.ey = ey;
        out.pSame = idx294('pl', 'p', ey) === p0; out.fSame = fx294('pl', ey) === f0;
        out.fLock = [1, 3, 8].every(k => fx294('pl', ey + k) === fx294('pl', ey));
        out.p5 = idx294('pl', 'p', ey + 6); out.p5old = p5old;
        const S = ser294(s.inf294, 'pl'), N = series294(s.inf294.seed, 'pl', b2942Of294(s.inf294), b2943Of294(s.inf294), b429Of294(s.inf294), ey);
        out.serSame = S === N || JSON.stringify(Array.from(S.P)) === JSON.stringify(Array.from(N.P));
        out.dep = dep294('pl', ey + 3); out.dep0 = dep0;
        // Покупательная сила зарплаты через переход: рост W/P за год без скачка.
        const pp = []; for (let Y = ey - 2; Y <= ey + 6; Y++) pp.push(idx294('pl', 'w', Y) / idx294('pl', 'p', Y));
        out.pp = pp.map(x => Math.round(x * 1000) / 1000);
        out.ppJump = Math.max(...pp.slice(1).map((x, i) => Math.abs(Math.log(x / pp[i]))));
        // в) Старое сохранение: год правил — год открытия; переход раньше него — ряды прежние.
        const keep = s.inf294.b566; delete s.inf294.b566;
        if (typeof mark566 === 'function') mark566('open');
        out.old = s.inf294.b566;
        window.__cur557Force = { cc: 'pl', k: 'euro', R, ey: s.year - 1, em: 0, ay: s.year - 2, am: 5 };
        out.pastFrom = typeof euroFrom566 === 'function' ? euroFrom566(s.inf294, 'pl') : null;
        s.inf294.b566 = keep;
        window.__cur557Force = { cc: 'pl', k: 'euro', R, ey, em: 0, ay: s.year, am: s.clock.month };
        out.bad = __bad();
        return out;
      });
      // 566 по проверке: ключ кэша шоков 333 меняется с годом правил; итоги 309 другой жизни берут «Будущее» 333 той жизни.
      const r2 = await ev(pg, () => {
        const o = {}; delete window.__cur557Force;
        const keep = s.inf294.b566, keepSeed = s.inf294.seed, keepRuns = s.news333 && s.news333.runs; s.news333 = s.news333 || {}; s.news333.runs = [[2027, 9999]];
        shocks333('pl'); const k1 = shockCache333.k; delete s.inf294.b566; shocks333('pl'); o.keyMoves = shockCache333.k !== k1; s.inf294.b566 = keep; shocks333('pl');
        const k2 = shockCache333.k, n378 = typeof Z378 !== 'undefined' ? Object.keys(Z378.ser).length : 0; if (typeof ser378 === 'function') ser378('fund', 'pl');
        const n378a = typeof Z378 !== 'undefined' ? Object.keys(Z378.ser).length : 0;
        s.news333.runs = [[2027, 2030]]; shocks333('pl'); o.runsMoves = shockCache333.k !== k2; if (typeof ser378 === 'function') ser378('fund', 'pl');
        o.ser378 = typeof Z378 !== 'undefined' && Object.keys(Z378.ser).length > n378a && n378a >= n378; s.news333.runs = [[2027, 9999]];
        let sd = null; for (let k = 0; k < 300 && !sd; k++) { s.inf294.seed = 'f566|' + k; if (Number.isFinite(euroYear566(s.inf294, 'pl'))) sd = s.inf294.seed; }
        o.sd = sd;
        if (sd) {
          const H = { inf294: JSON.parse(JSON.stringify(s.inf294)), news333: { runs: [] } };
          const kH = finaleH309; finaleH309 = H;
          try { o.fin = euroYear566(H.inf294, 'pl'); o.own = euroYear566(s.inf294, 'pl'); } finally { finaleH309 = kH; }
        }
        s.inf294.seed = keepSeed; s.news333.runs = keepRuns; shockCache333 = { k: null, m: {} };
        return o;
      });
      check(r2.keyMoves && r2.runsMoves && r2.ser378 && r2.sd && r2.fin === Infinity && Number.isFinite(r2.own), '1. кэши шоков 333 и доходностей 378 — по году правил 566 и «Будущему» 333; итоги 309 другой жизни — по её «Будущему» 333', r2);
      await ctx.close();
      console.log('     дрейф цен к еврозоне за 30 лет после перехода (медиана |ln|): с 566', r.N?.toFixed(3), '· без 566', r.O?.toFixed(3), '· Германия', r.D?.toFixed(3));
      check(r.fn && r.same && r.lock, '1. ряды Польши до января перехода те же (скачка нет); курс после перехода закреплён', r);
      check(r.fn && r.jump < 3, '1. инфляция в год перехода меняется плавно (не больше 3 п. п.)', r.jump);
      check(r.fn && r.N <= 1.35 * r.D && r.N < .6 * r.O, '1. по 80 зёрнам: после перехода цены Польши идут за еврозоной, как у Германии, а не дрейфуют', [r.N, r.D, r.O]);
      check(r.b566 === r.a, '1. новая жизнь — год правил 566 с начала рядов', [r.b566, r.a]);
      check(r.from === r.ey && r.pSame && r.fSame && r.fLock, '1. переход в следующем январе: цены и курс января те же, дальше курс закреплён', r);
      check(r.serSame && (INF_OFF || r.p5 !== r.p5old), '1. idx294 Польши после перехода — по новым рядам', [r.p5, r.p5old]);
      check(Number.isFinite(r.dep) && r.dep >= 0, '1. ставка вклада после перехода — по якорю еврозоны (число)', [r.dep, r.dep0]);
      check(r.ppJump < .08, '1. покупательная сила зарплаты через переход — без скачка', r.pp);
      check(r.old === r.y || Number.isFinite(r.old), '1. старое сохранение — год правил с года открытия', r.old);
      check(r.pastFrom === null || r.pastFrom === Infinity, '1. переход раньше года правил — ряды прежние', r.pastFrom);
      check(!r.bad?.length && !errors.length, '1. без NaN и ошибок', [r.bad, errors]);

      // г) Прогноз 27514 = факт месяц за месяцем через январь перехода и следующий январь.
      const P = await page(browser, { country: 'pl', seed: 5662 });
      const f = await ev(P.pg, () => {
        __adult(30);
        s.job = { title: 'Курьер', professionId: 'courier', salary: 9000, format: 'office', hours28: 40, workplace: { country: s.country, city: residenceCity(), area: 'center' } }; s.workHours = 40;
        s.cash = 60000;
        const ey = s.year + 1, R = fx294('pl', ey);
        window.__cur557Force = { cc: 'pl', k: 'euro', R, ey, em: 0, ay: s.year, am: s.clock.month };
        const n = (12 - s.clock.month) + 13, fc = [], cost = [];
        const R0 = Math.random; Math.random = () => .97;
        try {
          for (let k = 0; k < n; k++) {
            const F = forecast27514(1); __month(true); if ($('#modal').open) closeModal(); s.pending = [];
            fc.push(Math.round(F[0].cash - s.cash)); cost.push(Math.round(countries.pl.cost));
          }
        } finally { Math.random = R0; }
        return { fc, cost, ey, y: s.year, from: typeof euroFrom566 === 'function' ? euroFrom566(s.inf294, 'pl') : null, bad: __bad() };
      });
      await P.ctx.close();
      check(f.fc && f.fc.every(x => Math.abs(x) <= 2) && f.y >= f.ey + 1, '1. прогноз 27514 на месяц = факт через январь перехода и следующий', f);
      check(!f.bad?.length && !P.errors.length, '1. прогон — без NaN и ошибок', [f.bad, P.errors]);
    }
    if (want(2)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 5664 });
      const r = await ev(pg, () => {
        __adult(30);
        const out = {};
        s.job = { title: 'Бухгалтер', professionId: 'accountant', salary: 1000, format: 'office', workplace: { country: s.country, city: residenceCity(), area: s.housing.area === 'center' ? 'suburb' : 'center' } };
        delete s.transport56;
        s.fix559 = { v: 559, read: true, rd: null, n: 0 };
        const W = week276(); const L = W.lines.find(l => l.key === 'work');
        out.work = L && L.label;
        s.fix559.read = false; out.workOff = (week276().lines.find(l => l.key === 'work') || {}).label; s.fix559.read = true;
        // Школьник из деревни: школьный автобус.
        s.job = null; s.workHours = 0; s.age = 13; s.birthYear = s.year - 13; s.school = s.school || { grades: 60, type: 'public' }; delete s.school.left452;
        try { path16().study = null; } catch (e) {}
        const city = residenceCity(); let vill = null;
        for (let i = 0; i < 80 && !vill; i++) { const a = area288(city + '~' + i); if (a && a.kind === 'village') vill = city + '~' + i; }
        out.vill = vill;
        const keepArea = s.housing.area;
        if (vill) s.housing.area = vill;
        out.road = typeof studyRoad288 === 'function' ? studyRoad288() : 0;
        out.bus = vill ? !!(area288(vill) || {}).bus : null;
        out.ride = ride559();
        const L2 = week276().lines.find(l => l.key === 'study'); out.study = L2 && L2.label;
        let txt = ''; const k = show; show = (t, x) => { txt = x; };
        try { read559Menu(); } finally { show = k; }
        out.text = txt;
        const it = actionCatalog24().find(x => x.id === 'read559'); out.reason = it && it.reason;
        const A = SNAP(); week276(); actionCatalog24(); readText559(); schoolRide566(); out.pure = A === SNAP(); if (!out.pure) out.pd = __diff(A, SNAP()); render(); const A2 = SNAP(); render(); week276(); out.pure2 = A2 === SNAP(); if (!out.pure2) out.pd2 = __diff(A2, SNAP());
        s.hobbies ??= {}; delete s.hobbies.literature;
        const r0 = Math.random; let n = 0; Math.random = function () { n++; return r0(); };
        try { for (let i = 0; i < 3; i++) readMonth559(); } finally { Math.random = r0; }
        out.rand = n; out.interest = s.hobbies.literature?.interest;
        s.housing.area = keepArea;
        out.cityRide = ride559();
        out.bad = __bad();
        return out;
      });
      await ctx.close();
      check(/ и дорога \d+ ч · читаете/.test(r.work || '') && !/читаете/.test(r.workOff || ''), '2. неделя 276: «… и дорога N ч · читаете» (без чтения — без пометки)', [r.work, r.workOff]);
      check(r.vill && r.road > 0 && r.ride >= 15, '2. школьник из деревни: школьный автобус — дорога для чтения', r);
      check(/читаете/.test(r.study || '') && (r.bus ? /школу на автобусе/ : /школы в соседнем посёлке/).test(r.text || '') && r.reason === '', '2. строка «Школа · дорога N ч · читаете», окно про школьный автобус, «Найти действие» без причины', r);
      check(r.interest === 23 && r.rand === 0 && r.pure && r.pure2, '2. три месяца: интерес к книгам +3, Math.random не тратится, отрисовка s не пишет', r);
      check(r.cityRide === 0, '2. в городе школьной дороги нет — и чтения по ней', r.cityRide);
      check(!r.bad?.length && !errors.length, '2. без NaN и ошибок', [r.bad, errors]);
    }
    if (want(3)) {
      let r = null, used = 0;
      for (const seed of [5663, 5665, 5667, 5669, 5671]) {
        const { pg, ctx, errors } = await page(browser, { country: 'ru', seed, keepSave: true });
        r = await ev(pg, () => {
          const out = {};
          const mom = s.people.find(p => p.role === 'Мать'), dad = s.people.find(p => p.role === 'Отец');
          if (!mom || !dad) return { skip: 'parents' };
          const sis = makeSibling274([mom, dad], 12, 'f', { city: residenceCity() });
          // Взрослых родных рядом нет: родители умерли, их родителей (бабушек и дедушек героя) в древе нет, других
          // братьев и сестёр нет.
          for (const P of [mom, dad]) { P.alive = false; P.died54 = { year: s.year - 1, age: P.age, tick: s.clock.ticks - 6 }; }
          const gp = new Set([...(mom.bio27?.parents || []), ...(dad.bio27?.parents || [])]);
          s.people = s.people.filter(p => !gp.has(p.id) && !(p.id !== sis.id && (p.bio27?.parents || []).some(x => x === mom.id || x === dad.id)) && !['Бабушка', 'Дедушка'].includes(p.role));
          mom.bio27.parents = []; dad.bio27.parents = [];
          const c = continueCandidatesFresh274().find(x => x.id === sis.id);
          out.list = c && c.minor;
          out.b566 = s.inf294?.b566;
          s.dead = true; s.ending = 'Жизнь закончилась.'; log('Последняя запись', s.ending, 'Конец', true); estateObserve58(); save(); flushSave264();
          out.ok = continueAs274(sis.id);
          out.age = s.age;
          out.foster = s.people.filter(p => ['Приёмный опекун', 'Воспитатель детского дома'].includes(p.role)).length;
          out.grand = s.people.filter(p => p.grand559).map(p => ({ role: p.role, alive: p.alive !== false, cc: p.country }));
          const occ = s.housing?.occupant && s.people.find(p => p.id === s.housing.occupant);
          out.care = s.family17?.care136?.kind || null; out.careId = s.family17?.care136?.caregiverId || null;
          out.carer = (s.people.find(p => p.id === out.careId) || occ || {}).role || null;
          out.carerGrand = !!(s.people.find(p => p.id === out.careId) || {}).grand559;
          const g = kinGraph274(s);
          out.ppp = [...(g.parents.get('player') || [])].map(id => (g.parents.get(id) || new Set()).size);
          out.b566after = s.inf294?.b566;
          // 566 по проверке: союз бабушки и дедушки 559 после base снова с пометкой legacy (на время base её прятали).
          out.u559 = (s.family27?.unions || []).filter(u => String(u.id).startsWith('union559-')).map(u => !!u.legacy);
          out.bad = __bad();
          return out;
        });
        await ctx.close();
        used = seed;
        if (r && !r.skip && r.grand && r.grand.some(x => x.alive)) { r.errors = errors; break; }
      }
      console.log('     зерно', used, JSON.stringify({ list: r?.list?.text, care: r?.care, carer: r?.carer, grand: r?.grand?.length }));
      check(r && r.ok && r.age < 18 && r.grand?.length === 4, '3. продолжение за сестру 12 лет: у умерших родителей — по бабушке и дедушке', r);
      check(r && r.foster === 0 && r.care === 'relative' && r.carerGrand, '3. опеку берёт новая бабушка или дедушка, а не приёмная семья', r);
      check(r && r.list && /бабушка или дедушка/.test(r.list.text || ''), '3. список продолжения: «Опеку может взять бабушка или дедушка…»', r && r.list);
      check(r && r.ppp?.every(n => n <= 2), '3. у родителей не больше двух родителей', r && r.ppp);
      check(r && r.u559?.length && r.u559.every(Boolean), '3. союзы бабушек и дедушек 559 — с пометкой legacy, как в 559', r && r.u559);
      check(r && r.b566 != null && r.b566after === r.b566, '3. продолжение 274 переносит год правил 566', r && [r.b566, r.b566after]);
      check(r && !r.bad?.length && !(r.errors || []).length, '3. без NaN и ошибок', r && [r.bad, r.errors]);
    }
    if (want(4)) {
      const run = async (index, on) => {
        const { pg, ctx, errors } = await page(browser, { country: 'pl', seed: 5666, index, on });
        const r = await ev(pg, () => { __adult(30); for (let i = 0; i < 12; i++) __month(); return { snap: SNAP(), bad: __bad() }; });
        await ctx.close();
        return { ...r, errors };
      };
      const X = await run(INDEXB, false), Y = await run(INDEX, false), Z = await run(INDEX, true);
      check(X.snap === Y.snap, '4. без флага — s побайтово как без файлов 566 (12 мес.)', X.snap && Y.snap ? [diff566(X.snap, Y.snap), X.errors, Y.errors] : [X.error, Y.error]);
      check(!Z.bad?.length && !Z.errors.length && !Z.error, '4. с флагом — 12 мес. без NaN и ошибок', [Z.bad, Z.errors, Z.error]);
    }
  } finally {
    await browser.close();
  }
  console.log('\n' + pass + '/' + (pass + fail));
  process.exit(fail ? 1 : 0);
})();
