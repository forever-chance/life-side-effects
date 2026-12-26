// Проверки сборки 555 «Лечение при языке — по стране» (care555-data.js, care555.js).
//   node tools/verify555_care.js            — с индексом цен 294
//   INF=off node tools/verify555_care.js    — без индекса
//   BASE=1 — index.html без файлов 555: проверки нового поведения падают.  ONLY=0,1,… — разделы.
//  0. Подключение, кэш, build414, order_check, text_audit, «Что нового», таблица на все страны, без Math.random.
//  1. Страна с k 0 (Великобритания): язык ниже B1 — цена как без языка, в окне «переводчик бесплатный»;
//     страна с k .3 (Польша): × 1,3, в окне «дороже на 30%», счёт = сумма на кнопке; «Жизнь в стране» — строка.
//  2. Без window.__care555On — как 547 (× 1,25 везде); s 12 мес. побайтово как без файлов 555; с флагом — без NaN.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = D('index.html');
const INDEXB = INDEX0.replace(/<script src="care555(-data)?\.js[^"]*"><\/script>/g, '');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEXB : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 900) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'ru', seed = 555, gender = 'f', on = true, index = INDEX, flags = [], keepSave = false, startAge = 18 } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(([on, flags]) => { for (const f of flags) window[f] = 1; window.__lang547On = 1; if (on) window.__care555On = 1; }, [on, flags]);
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
    const order = ORD.scripts(INDEX0), d = order.indexOf('care555-data.js'), j = order.indexOf('care555.js'), l = order.indexOf('lang547.js'), f90 = order.indexOf('fixes27590-data.js');
    check(BASE || d > l && j === d + 1 && f90 > j && ORD.tail(order, j, f90), '0. care555-data.js и care555.js — после lang547, перед fixes27590*.js', order.slice(d - 2, j + 2));
    const raw = D('offline-assets.json'), off = JSON.parse(raw);
    check(BASE || ['care555.js', 'care555-data.js'].every(x => off.includes(x)) && JSON.stringify(off) === raw && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: два файла, одна строка, по порядку');
    const ver = require('./lib/ver454');
    const cache = +(/life-offline-317\.(\d+)/.exec(D('offline-worker.js')) || [0, 0])[1];
    check(BASE || ver.cache(D('offline-worker.js'), 423), '0. кэш life-offline-317.423 или новее', cache);
    const b414 = /const build414=\{name:'(\d+)',title:'([^']*)',cache:'317\.(\d+)'\}/.exec(D('launch414-data.js'));
    check(BASE || b414 && +b414[1] >= 555 && +b414[3] === cache, '0. build414 — сборка 555 и новее, кэш как у offline-worker.js', b414 && b414[0]);
    check(BASE || /\['555','Лечение при языке — по стране',/.test(D('ui453-data.js')), '0. «Что нового» 453: строка 555');
    check(BASE || /LIVE_DATA = \{[^}]*'care555-data\.js'/.test(D('tools/text_audit.py')), '0. care555-data.js — в LIVE_DATA text_audit');
    check(BASE || /care555:\s*555/.test(D('tools/order_check.js')), '0. order_check: LATE.care555');
    const src = BASE ? '' : ['care555.js', 'care555-data.js'].map(f => D(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')).join('\n');
    check(BASE || src && !/Math\.random\s*\(/.test(src) && !/^(let|var)\s/m.test(src) && !/\(\?<[!=]/.test(src), '0. без вызовов Math.random, верхних let/var и lookbehind');
    if (!BASE) {
      const box = {}; new Function('window', D('care555-data.js') + ';window.T=care555Country;')(box);
      const ALL = require('./lib/countries.js').KNOWN;
      const miss = ALL.filter(c => !box.T[c] || !(box.T[c].k === 0 || box.T[c].k >= .15 && box.T[c].k <= .35) || !/^[ABC]$/.test(box.T[c].c) || !box.T[c].src);
      check(!miss.length, '0. care555Country — все страны реестра, k 0 или .15–.35, уверенность и источник', miss);
    }
    check(BASE || fs.existsSync(path.join(ROOT, 'CHANGES-555.txt')), '0. CHANGES-555.txt');
  }

  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без файлов 555' : 'код: файлы 555') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  const probe = (country, lang) => async pg => ev(pg, ([lang]) => {
    __adult(35);
    const out = {}, prof = careOf284('Грипп', 'средняя'), x = path16();
    const raw = () => { const t = tab284(s.country), W = W284(s.country); return fin284(W * (fin284(prof.v) * t.care.visit + fin284(prof.d) * t.care.dayHospital + fin284(prof.o) * t.care.surgery)); };
    x.languages[lang] = 1;
    out.k = treatK547(); out.p = price284(prof); out.raw = raw();
    s.illness = { name: 'Грипп', severity: 'средняя', left: 2, recovery23: 2, treated: false };
    s.lastIllnessTick = s.clock.ticks;
    const W = illnessWindow284(s.illness);
    const c = W.card && W.card.build ? W.card.build() : { rows: [] };
    out.row = (c.rows || []).find(r => r.label === 'Язык') || null;
    const Q = quote284(prof);
    const paid = W.opts.find(o => /^Платная клиника · /.test(o.label));
    out.paidIn = paid ? paid.label.replace(/\s/g, '').includes(money(Q.paid.pay).replace(/\s/g, '')) : null;
    const n0 = (st284().bills || []).length;
    if (paid && !paid.disabled) { s.cash = Q.P * 10; paid.fn(); }
    const b = (st284().bills || []).slice(n0)[0];
    out.bill = b ? b.amt : null; out.pay = Q.paid ? Q.paid.pay : null;
    s.illness = null;
    const F = facts391(s.country);
    out.life = ((F.secs || []).find(x => x.key === 'health') || {}).text || '';
    out.bad = __bad();
    return out;
  }, [lang]);
  try {
    if (want(1)) {
      let A = await page(browser, { country: 'uk', seed: 5551 });
      const u = await probe('uk', 'en')(A.pg); u.err = A.errors; await A.ctx.close();
      A = await page(browser, { country: 'pl', seed: 5552 });
      const p = await probe('pl', 'pl')(A.pg); p.err = A.errors; await A.ctx.close();
      check(u.k === 1 && Math.abs(u.p - u.raw) < 0.01, '1. Великобритания (k 0): язык ниже B1 — цена как без языка', u);
      check(u.row && /бесплатн/.test(u.row.value) && !/дороже на/.test(u.row.note || ''), '1. Великобритания: в окне — «переводчик в больнице бесплатный»', u.row);
      check(/переводчика в больнице дают бесплатно/.test(u.life), '1. Великобритания: «Жизнь в стране» — строка о переводчике', u.life);
      check(Math.abs(p.k - 1.3) < 1e-9 && Math.abs(p.p - p.raw * 1.3) < 1, '1. Польша (k .3): цена × 1,3', p);
      check(p.row && /ниже B1/.test(p.row.value) && /дороже на 30%/.test(p.row.note || ''), '1. Польша: в окне — «дороже на 30%»', p.row);
      check(p.paidIn !== false && (p.bill == null || Math.abs(p.bill - p.pay) < 0.01), '1. Польша: счёт = сумма на кнопке', p);
      check(/дороже примерно на 30%/.test(p.life), '1. Польша: «Жизнь в стране» — строка о надбавке', p.life);
      check(!u.bad?.length && !p.bad?.length && !u.err.length && !p.err.length, '1. без NaN и ошибок', [u.bad, p.bad, u.err, p.err]);
    }
    if (want(2)) {
      let A = await page(browser, { country: 'uk', seed: 5553, on: false });
      const u = await probe('uk', 'en')(A.pg); await A.ctx.close();
      check(Math.abs(u.k - 1.25) < 1e-9, '2. без флага — Великобритания как 547 (× 1,25)', u.k);
      const run = async (index, on) => {
        const { pg, ctx, errors } = await page(browser, { country: 'pl', seed: 5554, index, on });
        const r = await ev(pg, () => { __adult(30); path16().languages.pl = 1; for (let i = 0; i < 12; i++) __month(); return { snap: SNAP(), bad: __bad() }; });
        await ctx.close();
        return { ...r, errors };
      };
      const X = await run(INDEXB, false), Y = await run(INDEX, false), Z = await run(INDEX, true);
      check(X.snap === Y.snap, '2. без флага — s побайтово как без файлов 555 (12 мес.)', X.snap && Y.snap ? '' : [X.error, Y.error]);
      check(!Z.bad?.length && !Z.errors.length && !Z.error, '2. с флагом — 12 мес. без NaN и ошибок', [Z.bad, Z.errors, Z.error]);
    }
  } finally {
    await browser.close();
  }
  console.log('\n' + pass + '/' + (pass + fail));
  process.exit(fail ? 1 : 0);
})();
