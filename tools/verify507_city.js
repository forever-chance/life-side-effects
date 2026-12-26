// Проверки сборки 507 «Город живёт своей жизнью» (city507-data.js, city507.js).
//   node tools/verify507_city.js            — с индексом цен 294
//   INF=off node tools/verify507_city.js    — без индекса
//   BASE=1 — index.html без файлов 507: проверки нового поведения падают.
//  0. Подключение, кэш, build414, director, text_audit, order_check, без Math.random и верхних let/var.
//  1. Под webdriver без window.__city507On — s побайтово как без файлов (24 мес. с работой).
//  2. state507 — чистая функция месяца: тот же ответ дважды, s не меняется, Math.random не тратится; эпизоды есть.
//  3. Ремонт дорог — дорога в неделе дольше (schedule23), деньги на транспорт те же.
//  4. Стройка — шум района (areaFx288: хуже спится).
//  5. Работы мало — резюме отбирают реже (odds299 через ctx299), сокращения чаще (layoffRisk231).
//  6. Район в моде — новые объявления дороже (housingQuote97).
//  7. Запись «Стройка у дома» (обычная), строка города 453, раздел «Город сейчас» в 391; отрисовка не пишет в s.
//  8. По проверке: сокращения 507 — под потолком 334; «Стройку закончили» — не после переезда в другой район.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = D('index.html');
const INDEXB = INDEX0.replace(/<script src="city507(-data)?\.js[^"]*"><\/script>/g, '');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEXB : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 900) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'ru', seed = 507, gender = 'm', on = true, base = false, age = '18' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { if (on) window.__city507On = 1; }, on);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: base ? INDEXB : INDEX, headers: { 'content-type': 'text/html' } });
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
  await pg.evaluate(([country, gender, age]) => {
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', age); set('gender', gender); set('name', ''); set('familyOrigin17', 'local');
  }, [country, gender, age]);
  // По проверке 507–508: зерно, «Родиться» и остановка часов — одним вызовом. Между отдельными вызовами часы игры
  // (pulse раз в 250 мс) берут Date.now, счётчик det сдвигается — под нагрузкой жизнь выходила другой (мигал раздел
  // «побайтово как без файлов»).
  await pg.evaluate(([sd, at]) => {
    window.__detBirth(sd, at);
    start();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    window.__detAfter();
  }, [seed, det.T0 + (seed % 1000) * 86400000]);
  await pg.evaluate(() => {
    s.pending = []; s.clock.running = false;
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; g.held = []; } if (s.director277) { s.director277.y = null; s.director277.sk = []; } };
    window.__month = keep => { if (!keep) __close(); s.clock.running = false; __room(); advanceMonth(); if ($('#modal').open) closeModal(); if (!keep) s.pending = []; if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if ($('#modal').open) closeModal(); if (!keep) s.pending = []; } };
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' || k === 'savedAt' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = () => { n++; return R(); }; return () => { Math.random = R; return n; }; };
    window.__moveTo = (cc, city) => { const from = s.country; s.country = cc; try { s.housing.country = cc; s.housing.city = city || countries[cc].city; } catch (e) {} for (const p of s.people) if (p.role === 'Партнер') p.country = cc; path16().residenceHistory.push({ country: cc, city: s.housing.city, from: s.clock.ticks, basis: 'Переезд' }); try { recordResidence231(from); } catch (e) {} path16().permits.push({ country: cc, basis: 'work', work: true, study: true, expires: s.clock.ticks + 600 }); };
    window.__adult = () => { s.age = 28; s.birthYear = s.year - 28; s.health = 90; s.mood = 60; s.clock.fatigue = 10; s.illness = null; try { thought277.auto.base = 0; } catch (e) {} };
    // Поездка «прямо сейчас»: завершается в этом месяце (travelEndMonth52 без хода месяца).
    window.__trip = (cc, city, m, days = 7) => { const x = travel52(); x.lastEnd = -1; s.clock.month = m; const t = { id: 'trip501-' + s.clock.ticks, status: 'away', departed: s.clock.ticks, home: s.country, country: cc, city, days, comfort: 'standard', fee: 0 }; x.trips.push(t); travelEndMonth52(); return t; };
  });
  return { pg, ctx, errors };
}

const find = (pg, kind) => ev(pg, k => {
  const cc = s.country, city = residenceCity();
  const L = eps507(k, cc, city), now = nowYM507();
  const e = L.find(x => x.a > now + 1 && x.a < now + 400);
  return e ? { ...e, cc, city, now } : null;
}, kind);
const setYM = (pg, ym) => ev(pg, ym => { s.year = Math.floor(ym / 12); s.clock.month = ym % 12; }, ym);

(async () => {
  if (want(0)) {
    const ORD = require('./order_check');
    const order = ORD.scripts(INDEX0), d = order.indexOf('city507-data.js'), j = order.indexOf('city507.js'), f516 = order.indexOf('fixes516.js'), f90 = order.indexOf('fixes27590-data.js');
    check(BASE || d > f516 && j === d + 1 && f90 > j && ORD.tail(order, j, f90), '0. city507-data.js и city507.js — после fixes516.js, перед fixes27590*.js', order.slice(d - 2, j + 3));
    const raw = D('offline-assets.json'), off = JSON.parse(raw);
    check(BASE || ['city507.js', 'city507-data.js'].every(x => off.includes(x)) && JSON.stringify(off) === raw && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: оба файла, одна строка, по порядку');
    const cache = +(/life-offline-317\.(\d+)/.exec(D('offline-worker.js')) || [0, 0])[1];
    check(BASE || cache >= 375, '0. кэш life-offline-317.375 или новее', cache);
    const b414 = /const build414=\{name:'(\d+)',title:'([^']*)',cache:'317\.(\d+)'\}/.exec(D('launch414-data.js'));
    check(BASE || b414 && +b414[1] >= 507 && +b414[3] === cache, '0. build414 — сборка 507 и новее, кэш как у offline-worker.js', b414 && b414[0]);
    check(BASE || /\['ordinary',\{fn:'city507'\}\]/.test(D('director277-data.js')), '0. director277-data.js: записи 507');
    check(BASE || require('./lib/ver454').dv(INDEX0, 375), '0. director277-data.js — ?v=317.375 и новее');
    const ta = D('tools/text_audit.py');
    check(BASE || /LIVE_DATA = \{[^}]*'city507-data\.js'/.test(ta) && /MARKUP_FILES = \{[^}]*'city507-data\.js'/.test(ta), '0. city507-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
    check(BASE || (+((D('tools/order_check.js').match(/city507:\s*(\d+)/)||[])[1]||0) >= 507), '0. order_check: LATE.city507');
    const src = BASE ? '' : ['city507.js', 'city507-data.js'].map(f => D(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')).join('\n');
    check(BASE || src && !/Math\.random/.test(src) && !/^(let|var)\s/m.test(src) && !/\(\?<[!=]/.test(src), '0. без Math.random, верхних let/var и lookbehind');
    check(BASE || /507/.test(D('docs/CLAUDE-full.md').split('\n## ')[0]) && fs.existsSync(path.join(ROOT, 'CHANGES-507.txt')) && /verify507_city/.test(D('docs/handoff/release-suite.sh')), '0. CLAUDE.md, CHANGES-507.txt, release-suite');
    check(BASE || /\['507',/.test(D('ui453-data.js')), '0. строка «Что нового» 507');
  }
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без файлов 507' : 'код: файлы 507') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    if (want(1)) {
      const run = () => { __adult(); for (let i = 0; i < 24; i++) __month(); return SNAP(); };
      const A = await page(browser, { on: false }), B = await page(browser, { on: false, base: true });
      const a = await ev(A.pg, run), b = await ev(B.pg, run);
      const dif = typeof a === 'string' && typeof b === 'string' ? await ev(A.pg, ([x, y]) => __diff(x, y), [a, b]) : [a, b];
      check(typeof a === 'string' && a === b, '1. без window.__city507On — s побайтово как без файлов 507 (24 мес.)', dif);
      check(A.errors.length === 0 && B.errors.length === 0, '1. без ошибок страницы', [...A.errors, ...B.errors]);
      await A.ctx.close(); await B.ctx.close();
    }
    const P = await page(browser, { on: true, base: BASE });
    const { pg } = P;
    await ev(pg, () => __adult());
    if (want(2)) {
      const r = await ev(pg, () => {
        const done = __rand(), before = SNAP(), cc = s.country, city = residenceCity(), now = nowYM507();
        const a = JSON.stringify(state507(cc, city, now + 30)), b = JSON.stringify(state507(cc, city, now + 30));
        const n = { road: 0, build: 0, jobless: 0, fashion: 0 };
        for (const k of Object.keys(n)) n[k] = eps507(k, cc, city).filter(e => e.b > now && e.a < now + 600).length;
        return { same: a === b, still: before === SNAP(), rnd: done(), n };
      });
      check(r.same && r.still && r.rnd === 0, '2. state507 — тот же ответ, s не меняется, Math.random не тратится', r);
      check(r.n && r.n.road > 0 && r.n.build > 0 && r.n.fashion > 0, '2. в ближайшие 50 лет в городе есть ремонт дорог, стройки и модные районы', r.n);
    }
    if (want(3)) {
      const e = await find(pg, 'road');
      const r = e && await ev(pg, ([ym, before]) => {
        const job = path16 && s.job;
        if (!s.job) { s.job = { title: 'Курьер', professionId: 'courier', salary: 30000 * 12, format: 'office', hours28: 40, workplace: { country: s.country, city: residenceCity(), area: 'center' } }; s.workHours = 40; }
        s.job.workplace = { ...(s.job.workplace || {}), country: s.country, city: residenceCity() };
        s.year = Math.floor(before / 12); s.clock.month = before % 12;
        const q0 = schedule23().road, t0 = transport16({ ...s.job, country: s.country, city: residenceCity(), area: s.job.workplace.area });
        s.year = Math.floor(ym / 12); s.clock.month = ym % 12;
        const q1 = schedule23(), t1 = transport16({ ...s.job, country: s.country, city: residenceCity(), area: s.job.workplace.area });
        return { q0, q1: q1.road, add: q1.road507, t0, t1, fmt: s.job.format };
      }, [e.a, e.a - 1]);
      check(r && !r.nojob && (r.q0 === 0 || r.q1 > r.q0) && r.t0 === r.t1, '3. ремонт дорог: дорога в неделе дольше, транспорт тот же', r || e);
    }
    if (want(4)) {
      const e = await find(pg, 'build');
      const r = e && await ev(pg, e => {
        s.housing.area = e.area; s.housing.city = e.city;
        s.year = Math.floor((e.a - 1) / 12); s.clock.month = (e.a - 1) % 12; const f0 = areaFx288();
        s.year = Math.floor(e.a / 12); s.clock.month = e.a % 12; const f1 = areaFx288();
        return { s0: f0.sleep, s1: f1.sleep, b: !!f1.build507, area: f1.area?.id };
      }, e);
      check(r && r.s1 === 1 && r.b && r.area === e.area, '4. стройка в районе дома — хуже спится (areaFx288)', r || e);
    }
    if (want(5)) {
      const r = await ev(pg, () => {
        const cc = s.country, city = residenceCity(), now = nowYM507();
        let ym = null; for (let m = now; m < now + 1200; m++) if (state507(cc, city, m).jobless) { ym = m; break; }
        if (ym == null) return null;
        const v = { id: 'v507', country: cc, city, format: 'office', profession: 'courier' };
        const prev = (ym - 1);
        let ymOff = null; for (let m = ym - 1; m > ym - 200; m--) if (!state507(cc, city, m).jobless) { ymOff = m; break; }
        s.year = Math.floor(ymOff / 12); s.clock.month = ymOff % 12; const o0 = odds299(cc, .6, ctx299(v)).resume;
        s.job = s.job || { title: 'x', salary: 1000, workplace: { country: cc, city } }; s.job.workplace = { ...(s.job.workplace || {}), country: cc, city };
        const co = { finance: 60, size: 'medium' }; const l0 = layoffRisk231(co);
        s.year = Math.floor(ym / 12); s.clock.month = ym % 12; const c1 = ctx299(v), o1 = odds299(cc, .6, c1), l1 = layoffRisk231(co);
        const ob = B507.odds299(cc, .6, { ...c1, city507: undefined }).resume;
        return { o0: ob, o1: o1.resume, why: oddsWhy299(o1), l0, l1, rec: state507(cc, city, ym).jobless.rec };
      });
      check(r && r.o1 < r.o0 && r.l1 > r.l0 && r.why.some(x => /мало работы/.test(x)), '5. работы мало: резюме реже, сокращения чаще, причина в подсказке', r);
    }
    if (want(6)) {
      const e = await find(pg, 'fashion');
      const r = e && await ev(pg, e => {
        s.year = Math.floor((e.a - 1) / 12); s.clock.month = (e.a - 1) % 12; const q0 = housingQuote97(e.cc, e.city, e.area, 50, .5);
        s.year = Math.floor(e.a / 12); s.clock.month = e.a % 12; const q1 = housingQuote97(e.cc, e.city, e.area, 50, .5);
        return { r0: q0?.rent, r1: q1?.rent, k: e.k };
      }, e);
      check(r && r.r1 > r.r0 * 1.1, '6. район в моде — аренда новых объявлений дороже', r || e);
    }
    if (want(7)) {
      const e = await find(pg, 'build');
      const r = e && await ev(pg, e => {
        s.housing.area = e.area; s.housing.city = e.city; s.age = 30;
        s.year = Math.floor((e.a - 1) / 12); s.clock.month = (e.a - 1) % 12;
        delete s.city507; s.clock.ticks += 1; month507();
        s.year = Math.floor(e.a / 12); s.clock.month = e.a % 12; s.clock.ticks += 1; __room(); month507();
        const L = s.log[0], cls = typeof recordClass277 === 'function' ? recordClass277(L.title, L.text, L.tag) : null;
        render(); const before = SNAP(); render(); const line = document.querySelector('.city453')?.textContent || cityLine453();
        const F = facts391(s.country), sec = F.secs.find(x => x.key === 'city507');
        return { title: L.title, cls, still: before === SNAP(), line, sec: sec?.text };
      }, e);
      check(r && r.title === 'Стройка у дома', '7. запись «Стройка у дома»', r);
      check(r && /стройка у дома/.test(r.line || ''), '7. строка города 453: «стройка у дома»', r && r.line);
      check(r && /Стройка прямо у вашего дома/.test(r.sec || ''), '7. «Жизнь в стране» — раздел «Город сейчас»', r && r.sec);
      check(r && r.still, '7. отрисовка не пишет в s', r);
    }
    // ---------- 8. По проверке 507 ----------
    if (want(8)) {
      const r = await ev(pg, () => {
        const cc = s.country, city = residenceCity(), now = nowYM507();
        let ym = null; for (let m = now; m < now + 1200; m++) if (state507(cc, city, m).jobless) { ym = m; break; }
        const out = {};
        if (ym != null) {
          const keepY = s.year, keepM = s.clock.month; s.year = Math.floor(ym / 12); s.clock.month = ym % 12;
          s.job = s.job || { title: 'x', salary: 1000, workplace: { country: cc, city } }; s.job.workplace = { ...(s.job.workplace || {}), country: cc, city };
          const co = { finance: 60, size: 'medium' }, keepF = window.full334;
          window.full334 = () => true; const lf = layoffRisk231(co), lb = B507.layoffRisk231(co);
          window.full334 = () => false; const ln = layoffRisk231(co);
          window.full334 = keepF; s.year = keepY; s.clock.month = keepM;
          out.full = { lf, lb, ln };
        }
        // «Стройку закончили»: переехали в другой район до конца стройки — записи нет; остались — есть.
        const L = eps507('build', cc, city).filter(e => e.a > now + 1 && e.b - e.a >= 3), e = L[0];
        if (e) {
          const other = cityAreas288(city).find(a => a.id !== e.area);
          const go = (stay) => {
            s.age = 30; s.housing.area = e.area; s.housing.city = city; delete s.city507;
            s.year = Math.floor((e.a - 1) / 12); s.clock.month = (e.a - 1) % 12; s.clock.ticks += 1; __room(); month507();
            s.year = Math.floor(e.a / 12); s.clock.month = e.a % 12; s.clock.ticks += 1; __room(); month507();
            if (!stay && other) s.housing.area = other.id;
            const n0 = s.log.length;
            s.year = Math.floor(e.b / 12); s.clock.month = e.b % 12; s.clock.ticks += 1; __room(); month507();
            return s.log.slice(0, s.log.length - n0).map(x => x.title);
          };
          out.moved = go(false); out.stayed = go(true); out.other = !!other;
        }
        return out;
      });
      check(r && (!r.full || Math.abs(r.full.lf - r.full.lb) < 1e-12 && r.full.ln > r.full.lb), '8. работы мало: при полном потолке 334 сокращения прежние', r && r.full);
      check(r && (!r.other || !r.moved.includes('Стройку закончили')) && r.stayed && r.stayed.includes('Стройку закончили'), '8. «Стройку закончили» — только у того, кто живёт всё там же', r);
    }
    check(P.errors.length === 0, 'без ошибок страницы', P.errors);
    await P.ctx.close();
  } finally { await browser.close(); }
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
