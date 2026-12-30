// Проверки сборки 409 «Здоровье и продолжительность жизни» (health409-data.js, health409.js).
// Игра раздаётся с диска, сервер не нужен:  node tools/verify409_health.js   (BASE=1 — без файлов 409: проверки падают;
// INF=off — без индекса 294).
// 0. Файлы: подключены после mortality2581.js, перед fixes27590*.js; офлайн-список, кэш, CHANGES-409, CLAUDE.md.
//    Таблица — все страны реестра (и те, что заводятся): e0 мужчин ниже, чем женщин, q0, уверенность A/B/C, подобранный
//    возраст health409Age — у каждой страны и пола.
// 1. Формула: риск здоровья (mortality2581Base.deathChance258) — health409 по стране и полу героя; нигде нет NaN, риск
//    от 0 до 0,9, до 16 — ноль; расчёт только читает (s не меняется); итог года — 1 − (1 − здоровье)(1 − внешнее);
//    window.__health409Off — прежняя формула; внешняя часть 258.1 достраивает 45q15 страны поверх здоровья этой страны.
// 2. Быстрый стенд (обычная траектория здоровья): порядок стран по среднему возрасту смерти доживших до 16 — как у цели
//    (ранговая корреляция ≥ 0,95), каждая страна и пол — около цели, женщины живут дольше мужчин, возрасты смерти
//    расходятся (не все в 79–83), долгожители 95+ есть (у японок много, у россиян мало), до 100 — не толпой.
// 3. Поток случайных чисел: бросок смерти — ровно один Math.random в год; два года жизни с 409 и без — то же число
//    случайных чисел и тот же s.
// 4. Старое сохранение (сборка без 409): открывается без скачка здоровья, нового состояния не появляется.
// 5. Болезнь с предупреждением 281: план ставится и в свой день рождения убивает, как раньше.
const fs = require('fs'), path = require('path'), vm = require('vm');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ORD = require('./order_check');
const CC = require('./lib/countries');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const BASE = process.env.BASE === '1';
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (!ok && extra !== '' ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 700) : '')); };
const rd = f => { try { return fs.readFileSync(path.join(ROOT, f), 'utf8'); } catch (e) { return ''; } };
const drop409 = t => t.replace(/<script src="health409[^"]*"><\/script>/g, '');
const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null, on = n => !ONLY || ONLY.includes(String(n)); // ONLY=0,3 — только эти разделы

// ---------- 0. Файлы и таблица ----------
if (on(0)) {
  const html = rd('index.html'), order = ORD.scripts(html);
  const iD = order.indexOf('health409-data.js'), iJ = order.indexOf('health409.js'), iM = order.indexOf('mortality2581.js'), iQ = order.indexOf('fixes27590-data.js');
  check(iD > iM && iJ === iD + 1 && iJ < iQ, '0. health409-data.js и health409.js — после mortality2581.js, перед fixes27590*.js', [iM, iD, iJ, iQ]);
  check(iJ > 0 && ORD.tail(order, iJ, iQ), '0. порядок после health409.js до fixes27590*.js — допустимый (order_check)', iJ > 0 ? ORD.bad(order, iJ, iQ) : 'нет файла');
  { const V = require('./lib/ver454'); // 524: «не меньше своего номера» (у правленых позже файлов ?v растёт: mortality2581-data.js?v=489)
    check(['health409-data.js', 'health409.js', 'mortality2581-data.js'].every(f => V.fileV(html, f, 409, 237)), '0. ?v у новых и правленых файлов — 409 и новее', ['health409-data.js', 'health409.js', 'mortality2581-data.js'].map(f => (html.match(new RegExp(f.replace(/[.]/g, '\\.') + '\\?v=[\\d.]+')) || ['нет ' + f])[0])); }
  const off = JSON.parse(rd('offline-assets.json') || '[]');
  check(off.includes('health409-data.js') && off.includes('health409.js'), '0. оба файла — в offline-assets.json');
  check(!/life-offline-317\.233'/.test(rd('offline-worker.js')), '0. имя офлайн-кэша поднято (не 317.233)');
  check(/409/.test(rd('CHANGES-409.txt')) && /(Текущая сборка —|до неё) 409/.test(rd('docs/CLAUDE-full.md')) && /health409/.test(rd('docs/CLAUDE-full.md')), '0. CHANGES-409.txt и CLAUDE.md (сборка наверху, раздел о 409)');
  // Таблица — vm без браузера.
  const sb = { console, Math, Number, Object, Array, String, JSON, s: null }; sb.window = sb; vm.createContext(sb);
  const load = f => { const src = rd(f); if (!src) return false; vm.runInContext(src.replace(/^'use strict';/, '').replace(/^const /gm, 'var ').replace(/^let /gm, 'var '), sb, { filename: f }); return true; };
  load('mortality2581-data.js');
  const have = load('health409-data.js');
  check(have, '0. health409-data.js есть');
  if (have) {
    const H = sb.health409Country, A = sb.health409Age, bad = [], badA = [];
    for (const cc of CC.KNOWN) {
      const r = H[cc];
      if (!r || !(r.m > 50 && r.f > r.m && r.f < 95 && r.q0 > 0 && r.q0 < (cc === 'ng' ? 80 : 60) /* 582, решение Ани: в Нигерии младенческая смертность выше 60‰ (NDHS 2023–24: 63; оценки 2024: около 70) */ && /^[ABC]$/.test(r.c))) bad.push(cc + ':' + JSON.stringify(r));
      const a = A[cc];
      if (!a || !['m', 'f'].every(g => Number.isFinite(a[g]) && a[g] > 55 && a[g] < 110)) badA.push(cc + ':' + JSON.stringify(a));
    }
    check(!bad.length, '0. health409Country — все ' + CC.KNOWN.length + ' стран реестра: e0 мужчин ниже, чем женщин, q0, уверенность A/B/C', bad);
    check(!badA.length, '0. health409Age — подобранный возраст у каждой страны и пола', badA);
    const ex = Object.keys(H).filter(cc => !CC.KNOWN.includes(cc));
    check(!ex.length, '0. в таблице нет кодов, которых не знает реестр', ex);
    check(H.jp.f > H.de.f && H.de.m > H.ru.m && H.ru.f - H.ru.m > 8 && H.jp.f - H.jp.m > 5, '0. таблица правдоподобна: японки дольше немок, разрыв полов в России — больше 8 лет');
    check(rd('mortality2581-data.js').includes('ke:{m:300,f:220') && rd('mortality2581-data.js').includes('ph:{m:260,f:130'), '0. 258.1: 45q15 Кении и Филиппин — снова настоящие (продолжительность жизни подбирает 409)');
  }
}

async function page(browser, { country = 'ru', gender = 'm', age = '18', seed = 409, off409 = false, base = BASE } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(([inf, off]) => { if (inf === 'off') window.__inf294Off = true; if (off) window.__health409Off = true; }, [process.env.INF || '', off409]);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    let body = rel === 'offline-game.js' ? '' : fs.readFileSync(f);
    if (rel === 'index.html' && base) body = Buffer.from(drop409(body.toString('utf8')));
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx, { seed });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(([c, g, a]) => { for (const [k, v] of [['startAge', a], ['country', c], ['gender', g]]) { const e = document.getElementById(k); if (!e) continue; e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); } }, [country, gender, age]);
  await det.beforeBirth(pg, { seed });
  await pg.evaluate(() => [...document.querySelectorAll('button')].find(b => /Родиться/.test(b.textContent)).click());
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock");
  await det.afterBirth(pg);
  await pg.evaluate(() => {
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false; s.clock.resumeAfterChoice = false; s.clock.speed = 0;
    let n = 0; const rc = Math.random; window.__rc = 0; Math.random = function () { window.__rc++; return rc.apply(this, arguments); };
    window.__month = () => { s.pending = []; if ($('#modal').open) closeModal(); advanceMonth(); s.pending = s.dead ? s.pending : []; if ($('#modal').open) closeModal(); };
  });
  return { pg, ctx, errors };
}

(async () => {
  const browser = await chromium.launch({ args: ['--disable-dev-shm-usage'] });
  // ---------- 1. Формула ----------
  if (on(1) || on(2)) {
    const { pg, ctx, errors } = await page(browser, { country: 'ru', gender: 'm', age: '18' });
    const r = await pg.evaluate((KNOWN) => {
      const out = {};
      out.loaded = typeof health409 === 'function' && typeof health409Base === 'object' && mortality2581Base.deathChance258 !== health409Base.deathChance258;
      if (!out.loaded) return out;
      const keep = JSON.stringify(s), cc0 = s.country, g0 = s.gender;
      const nan = [], wrong = [];
      for (const cc of KNOWN) for (const g of ['m', 'f']) {
        s.country = cc; s.gender = g;
        for (let a = 0; a <= 110; a += 3) for (const t of [NaN, -5, 0, 30, 50, 70, 100, 130]) {
          const h = mortality2581Base.deathChance258(a, t);
          if (!Number.isFinite(h) || h < 0 || h > .9 || (a < 16 && h !== 0)) nan.push(cc + g + a + '/' + t + ':' + h);
          if (Number.isFinite(t) && Math.abs(h - health409(a, t, cc, g)) > 1e-15) wrong.push(cc + g + a);
        }
        const e = extChance2581(40); if (!Number.isFinite(e) || e < 0) nan.push('ext ' + cc + g + ':' + e);
      }
      s.country = cc0; s.gender = g0;
      out.nan = nan.slice(0, 5); out.wrong = wrong.slice(0, 5);
      out.pure = JSON.stringify(s) === keep;
      // Итог года = 1 − (1 − здоровье)(1 − внешнее) (258.1), здоровье — 409.
      s.mort2581 = { t0: -1e9 }; s.age = 40;
      out.sum = [[40, 90], [60, 50], [85, 30]].every(([a, t]) => { const h = health409(a, t), e = extChance2581(a); return Math.abs(deathChance258(a, t) - Math.min(.9, 1 - (1 - h) * (1 - e))) < 1e-12; });
      // Больше здоровья — меньше риск; старше — больше; одна страна и пол — к женщинам ниже.
      out.mono = health409(80, 70, 'de', 'm') < health409(80, 50, 'de', 'm') && health409(85, 50, 'de', 'm') > health409(80, 50, 'de', 'm') && health409(80, 50, 'de', 'f') < health409(80, 50, 'de', 'm') && health409(80, 50, 'jp', 'f') < health409(80, 50, 'ru', 'f');
      // Недостаток здоровья в молодости и средних летах смертелен, как до 409 (прежняя формула health259).
      { const o = (a, tr) => Math.min(.9, .038 * Math.exp(.07 * (a - 80)) * Math.exp(.11 * (65 - tr)));
        out.def = [['jp', 'f', 50, 60], ['ru', 'm', 35, 60], ['de', 'm', 45, 30], ['ru', 'f', 65, 40]].map(([cc, g, a, d]) => { const tr = ref409(a) - d; return [cc + g + a, +health409(a, tr, cc, g).toFixed(4), +o(a, tr).toFixed(4)]; }); }
      // Рост с возрастом при том же здоровье — удвоение за 3,5–8 лет (было — за 2,6 года вместе с потолком).
      const dbl = Math.log(2) / Math.log(health409(81, ref409(81), 'de', 'm') / health409(80, ref409(80), 'de', 'm'));
      out.dbl = +dbl.toFixed(2);
      // Внешняя часть 258.1 — 45q15 страны поверх здоровья этой страны и пола.
      const keepMult = mult2581; mult2581 = () => mortality2581Cfg.mulMean; const adult = [];
      for (const cc of KNOWN) for (const g of ['m', 'f']) {
        s.country = cc; s.gender = g; let S = 1; for (let a = 16; a <= 60; a++) S *= 1 - extChance2581(a);
        const T = mortality2581Country[cc][g] / 1000, H = -Math.log(1 - T), want = 1 - Math.exp(-Math.max(mortality2581Cfg.minShare * H, H - part409(cc, g)));
        if (Math.abs((1 - S) / want - 1) > .02) adult.push([cc, g, 1 - S, want]);
      }
      mult2581 = keepMult; s.country = cc0; s.gender = g0;
      out.adult = adult.slice(0, 5);
      // Выключатель — прежняя формула (стенды «до/после»).
      window.__health409Off = true;
      out.off = Math.abs(mortality2581Base.deathChance258(80, 65) - .038) < 1e-12 && Math.abs(mortality2581Base.deathChance258(70, 50) - Math.min(.9, .038 * Math.exp(.07 * -10) * Math.exp(.11 * 15))) < 1e-12;
      window.__health409Off = false;
      // Один бросок в год.
      s.age = 30; const r0 = window.__rc; mortality258(); out.draws = window.__rc - r0;
      // Быстрый стенд: обычная траектория (сглаженное здоровье — обычное с поправкой на typ), внешняя часть — среднее поведение.
      mult2581 = () => mortality2581Cfg.mulMean;
      const delta = -Math.log(health409Cfg.typ) / health409Cfg.beta, rows = [];
      for (const cc of KNOWN) for (const g of ['m', 'f']) {
        s.country = cc; s.gender = g;
        let S = 1, M = 0, M2 = 0, p95 = 0, p100 = 0, mid = 0;
        for (let a = 16; a <= 100; a++) {
          const h = health409(a, ref409(a) - delta, cc, g), e = extChance2581(a), p = a >= 100 ? 1 : Math.min(.9, 1 - (1 - h) * (1 - e));
          if (a === 95) p95 = S; if (a === 100) p100 = S;
          if (a >= 79 && a <= 83) mid += S * p;
          M += a * S * p; M2 += a * a * S * p; S *= 1 - p;
        }
        rows.push({ cc, g, M, sd: Math.sqrt(M2 - M * M), p95, p100, mid, goal: target409(cc, g) });
      }
      mult2581 = keepMult; s.country = cc0; s.gender = g0; s.age = 18;
      out.rows = rows;
      out.restored = JSON.stringify(s.people) === JSON.stringify(JSON.parse(keep).people);
      return out;
    }, CC.KNOWN);
    check(r.loaded, '1. 409 подключена: риск здоровья 258.1 заменён (mortality2581Base.deathChance258)');
    if (r.loaded) {
      check(!r.nan.length, '1. риск по всем странам, полам, возрастам 0–110 и любому здоровью (и NaN) — число от 0 до 0,9, до 16 — ноль', r.nan);
      check(!r.wrong.length, '1. риск здоровья — health409 по стране и полу героя', r.wrong);
      check(r.pure, '1. расчёт только читает: s не меняется');
      check(r.sum, '1. итог года — 1 − (1 − здоровье)(1 − внешнее), здоровье — 409');
      check(r.mono, '1. больше здоровья — риск ниже; старше — выше; женщины и Япония — ниже');
      check(r.def.slice(0, 3).every(([, n, o]) => n >= .85 * o && n <= 1.5 * o + .002) && r.def[3][1] >= .5 * r.def[3][2], '1. недостаток здоровья до 60 лет — смертелен, как до 409; в 65 — не меньше половины прежнего', r.def);
      check(r.dbl >= 3.5 && r.dbl <= 8, '1. рост риска с возрастом при том же здоровье — удвоение за 3,5–8 лет (было 2,6): ' + r.dbl, r.dbl);
      check(!r.adult.length, '1. внешняя часть 258.1 — 45q15 страны поверх здоровья этой страны и пола (±2%)', r.adult);
      check(r.off, '1. window.__health409Off — прежняя формула health259');
      check(r.draws === 1, '1. mortality258 — ровно один Math.random', r.draws);
      const rows = r.rows;
      // Ранговая корреляция (Спирмен) — модель и цель.
      const rank = a => { const idx = a.map((v, i) => [v, i]).sort((x, y) => x[0] - y[0]); const out = []; idx.forEach(([, i], k) => { out[i] = k; }); return out; };
      const rm = rank(rows.map(x => x.M)), rg = rank(rows.map(x => x.goal)), n = rows.length;
      const rho = 1 - 6 * rm.reduce((acc, v, i) => acc + (v - rg[i]) ** 2, 0) / (n * (n * n - 1));
      check(rho >= .95, '2. порядок стран и полов по возрасту смерти — как у цели: ρ = ' + rho.toFixed(3), rho);
      // Стенд — одна траектория на все жизни (у живых игроков здоровье разное, A подобран по ним — health409_fit точнее):
      // у долгоживущих женщин он ниже цели на 2–3 года, поэтому допуск ±3,5.
      const far = rows.filter(x => Math.abs(x.M - x.goal) > 3.5).map(x => x.cc + x.g + ' ' + x.M.toFixed(1) + '/' + x.goal.toFixed(1));
      check(!far.length, '2. средний возраст смерти доживших до 16 — около цели (±3,5 года, одна обычная траектория)', far);
      const byc = {}; for (const x of rows) (byc[x.cc] ??= {})[x.g] = x;
      const fm = Object.entries(byc).filter(([, v]) => !(v.f.M > v.m.M + 2)).map(([k]) => k);
      check(!fm.length, '2. женщины живут дольше мужчин в каждой стране (больше 2 лет)', fm);
      const narrow = rows.filter(x => x.mid > .3 || x.sd < 9).map(x => x.cc + x.g + ' 79–83: ' + (100 * x.mid).toFixed(0) + '%, SD ' + x.sd.toFixed(1));
      check(!narrow.length, '2. возрасты смерти расходятся: в 79–83 — не больше 30% умерших, разброс не меньше 9 лет', narrow);
      // Стенд — одна «обычная» траектория (у всех одно здоровье): хвост тоньше, чем у живых игроков (по траекториям
      // health409_fit: японки 29%, немки 15%, немцы 6%, россияне 0,6%); здесь — порядок и границы.
      check(byc.jp.f.p95 > .08 && byc.jp.f.p95 < .45 && byc.jp.f.p95 > byc.de.f.p95 && byc.de.f.p95 > byc.de.m.p95 && byc.de.m.p95 > byc.ru.m.p95 && byc.de.m.p95 < .12 && byc.ru.m.p95 < .03,
        '2. долгожители 95+: японки > немки > немцы > россияне, у японок — 8–45%, у россиян — меньше 3%', [byc.jp.f.p95, byc.de.f.p95, byc.de.m.p95, byc.ru.m.p95].map(v => v.toFixed(3)));
      const hund = rows.filter(x => x.p100 > .12).map(x => x.cc + x.g + ':' + x.p100.toFixed(3));
      check(!hund.length, '2. до 100 доживают не толпой (меньше 12%)', hund);
      check(r.restored, '1. люди мира не тронуты');
    }
    check(!errors.length, '1. без ошибок страницы', errors);
    await ctx.close();
  }
  // ---------- 3. Поток случайных чисел: два года с 409 и без ----------
  if (on(3)) {
    const run = async off409 => {
      const p = await page(browser, { country: 'ru', gender: 'm', age: '18', seed: 4091, off409 });
      const r = await p.pg.evaluate(() => { const r0 = window.__rc; for (let i = 0; i < 26; i++) window.__month(); const x = JSON.parse(JSON.stringify(s)); delete x.savedAt; /* время записи — часы машины */
        /* Поля, которые заводит отрисовка или окно лениво, — в разные моменты в двух страницах (не 409): */
        delete x.atlasHomes89; delete x.tuition44; if (x.finance36) delete x.finance36.migratedAt;
        const canon = v => Array.isArray(v) ? v.map(canon) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map(k => [k, canon(v[k])])) : v; /* порядок полей, заведённых лениво, — тоже тайминг */
        return { rc: window.__rc - r0, age: s.age, dead: !!s.dead, s: JSON.stringify(canon(x)) }; });
      r.errors = p.errors; await p.ctx.close(); return r;
    };
    const a = await run(false), b = await run(true);
    check(a.age >= 20 && !a.dead && !b.dead, '3. два года жизни прошли (день рождения — бросок смерти)', [a.age, a.dead, b.dead]);
    check(a.rc === b.rc && a.rc > 0, '3. поток Math.random за два года — тот же, что без 409: ' + a.rc + ' / ' + b.rc);
    const str = v => v === undefined ? 'нет поля' : JSON.stringify(v).slice(0, 60);
    const diffs = (x, y, at = 's', out = []) => { if (out.length > 8) return out; if (JSON.stringify(x) === JSON.stringify(y)) return out; if (x && y && typeof x === 'object' && typeof y === 'object') { for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) diffs(x[k], y[k], at + '.' + k, out); } else out.push(at + ': ' + str(x) + ' / ' + str(y)); return out; };
    check(a.s === b.s, '3. s после двух лет — тот же, что без 409 (здоровье, сглаженное здоровье, план 281)', a.s === b.s ? '' : diffs(JSON.parse(a.s), JSON.parse(b.s)));
    check(!a.errors.length && !b.errors.length, '3. без ошибок страницы', a.errors.concat(b.errors));
  }
  // ---------- 4. Старое сохранение ----------
  if (on(4)) {
    const A = await page(browser, { country: 'de', gender: 'f', age: '18', seed: 4092, base: true });
    const raw = await A.pg.evaluate(() => {
      for (let i = 0; i < 8; i++) window.__month();
      s.health = 61.5; s.healthTrend258 = 63.25;
      return JSON.stringify({ format: 'life-side-effects', version: 1, lives: [s] });
    });
    await A.ctx.close();
    const B = await page(browser, { country: 'de', gender: 'f', age: '18', seed: 4093 });
    const r = await B.pg.evaluate(raw => {
      const old = JSON.parse(raw).lives[0];
      importLives(JSON.parse(raw)); const ids = vaultIndex().ids; loadCharacter(ids[ids.length - 1]);
      if (typeof flushSave264 === 'function') flushSave264();
      const pick = x => JSON.stringify({ h: x.health, t: x.healthTrend258, f: x.health259, m: x.mort2581 ?? null, i: x.ill281 ?? null });
      return { same: pick(s) === pick(old), name: s.name === old.name, newKey: /409/.test(Object.keys(s).join(',')), ok: typeof health409 === 'function' };
    }, raw);
    check(r.ok && r.name, '4. старое сохранение (сборка без 409) открывается', r);
    check(r.same, '4. здоровье, сглаженное здоровье, форма, 258.1 и 281 — те же, что в сохранении (скачка нет)', r);
    check(!r.newKey, '4. новое состояние в s не заводится');
    check(!B.errors.length, '4. без ошибок страницы', B.errors);
    await B.ctx.close();
  }
  // ---------- 5. Болезнь с предупреждением 281 ----------
  if (on(5)) {
    const { pg, ctx, errors } = await page(browser, { country: 'jp', gender: 'f', age: '18', seed: 4094 });
    const r = await pg.evaluate(() => {
      if (typeof health409 !== 'function' || typeof scheme281 !== 'function') return { skip: true };
      s.age = 84; s.health = 40; s.healthTrend258 = 40; s.ill281 = null; s.mort2581 = { t0: -1e9 }; delete s.illness;
      const rnd = Math.random; Math.random = () => 0;
      let died, plan;
      try { died = mortality258(); plan = s.ill281?.plan ? { ...s.ill281.plan } : null; } finally { Math.random = rnd; }
      if (!plan) return { died, plan };
      s.age = plan.age; s.clock.ticks = plan.die; plan.st === 'wait' && (s.ill281.plan.st = 'treat');
      Math.random = () => .999; let died2; try { died2 = mortality258(); } finally { Math.random = rnd; }
      const out = { died, plan, died2, cause: s.deathCause2758 || null };
      // 98 лет: план на год (смерть в 99), а не смерть без предупреждения; 99 — без плана (в 100 игра кончается сама).
      for (const a of [98, 99]) {
        s.dead = false; s.age = a; s.health = 20; s.healthTrend258 = 20; s.ill281 = null; s.mort2581 = { t0: -1e9 }; delete s.illness; delete s.deathCause2758;
        Math.random = () => 0; let d; try { d = mortality258(); } finally { Math.random = rnd; }
        out['a' + a] = { died: d, age: s.ill281?.plan?.age ?? null };
      }
      return out;
    });
    check(r.a98 && r.a98.died === false && r.a98.age === 99, '5. 281: в 98 лет — план на год (смерть в 99), а не смерть без предупреждения', r.a98);
    check(r.a99 && r.a99.age === null, '5. 281: в 99 лет — без плана (в 100 игра кончается сама)', r.a99);
    check(!r.skip && r.died === false && r.plan && r.plan.age > 84 && r.plan.age <= 86 && r.plan.comp === 'health', '5. 281: выпавший бросок — не смерть сразу, а план болезни на 1–2 года вперёд', r);
    check(r.died2 === true && !!r.cause, '5. 281: в день рождения плана — смерть от болезни плана', r);
    check(!errors.length, '5. без ошибок страницы', errors);
    await ctx.close();
  }
  await browser.close();
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
