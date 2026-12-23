// Проверки сборки 429 «Деньги и жильё: хвосты» (fixes429-data.js, fixes429.js; точечно — inflation294.js).
//   node tools/verify429_money.js            — с индексом цен 294
//   INF=off node tools/verify429_money.js    — без индекса
//   BASE=1 — index.html без fixes429*.js и inflation294.js из REF (по умолчанию HEAD~ до 429): проверки падают.
// Игра раздаётся с диска; детерминизм — tools/det27567.js с зерном. ONLY=0,1… — разделы.
//  0. Подключение: порядок, офлайн-список, кэш 317.269 и новее, build414, text_audit, LATE, без Math.random,
//     lookbehind и верхних let/var; CLAUDE.md, CHANGES-429.txt, release-suite.
//  1. Под webdriver без window.__fix429On — s побайтово как без файлов 429 (ru с машиной, ph с родными на заработках).
//  2. Налог при продаже жилья: число в окне = списание; своё жильё и долгое владение — без налога; страна без строки
//     (br) — окно и деньги как раньше. Без индекса жильё не дорожает — «налога нет».
//  3. Переводы 410: комиссия и курс дня — получатель получает меньше, чем ушло у отправителя; прогноз полгода = факт.
//  4. 294.2: страховка машины растёт с ценами с года покупки (с индексом), прогноз 18 мес. (через январь) = факт.
//  5. Цены пород у заводчиков — с ценами страны с года правил 429.
//  6. Привязанная валюта (ОАЭ): с года b429 — без девальваций; до него ряды прежние; Казахстан — число девальваций.
//  7. Риски по богатству: мошенники 334 забирают больше у богатого, «просит в долг» 344 — больше и чаще.
//  8. Жизнь ru с 18 до 45 со всеми флагами — без ошибок и NaN.
//  9. Новая жизнь в ОАЭ с 18: год правил 429 ставится до стартовых денег — запас в месяцах расходов тот же, что без 429.
// 10. Налог: унаследованное жильё — от стоимости на день наследования, в Италии без налога; США — потолок своего жилья;
//     Россия — «единственное жильё»; серая кнопка продажи с ипотекой — своя причина, если она есть.
const fs = require('fs'), path = require('path'), vm = require('vm'), cp = require('child_process');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const BASE = process.env.BASE === '1';
const REF = process.env.REF || (() => { try { return cp.execFileSync('git', ['log', '--format=%H', '-1', '--', 'fixes420.js'], { cwd: ROOT, encoding: 'utf8' }).trim(); } catch (e) { return 'HEAD'; } })();
const RD = f => BASE ? cp.execFileSync('git', ['show', REF + ':' + f], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 26 }) : D(f);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = D('index.html');
const NO429 = INDEX0.replace(/<script src="fixes429(-data)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NO429 : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1600) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));
const INF = process.env.INF === 'off';

async function page(browser, { country = 'ru', seed = 429, gender = 'f', on = true, index = INDEX, age = '18', flags = [] } = {}) {
  const det = require('./det27567.js');
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(([on, fl]) => { for (const k of fl) window[k] = 1; if (on) window.__fix429On = 1; }, [on, flags]);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: index, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    const body = rel === 'offline-game.js' ? '' : BASE && rel === 'inflation294.js' ? RD(rel) : fs.readFileSync(f);
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx, { seed });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(([seed, country, gender, age]) => {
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
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0;
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; } if (s.director277) { s.director277.y = null; s.director277.sk = []; s.director277.last = {}; s.director277.rep = {}; } };
    window.__month = (keep) => { if (!keep) __close(); s.clock.running = false; s.illness = null; __room(); advanceMonth(); if (!keep) s.pending = []; if ($('#modal').open) closeModal(); if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if (!keep) s.pending = []; if ($('#modal').open) closeModal(); } };
    window.__grow = (age) => { const d = age - s.age; s.age = age; s.birthYear = s.year - age; for (const p of s.people) { p.age += d; if (Number.isFinite(p.birthYear)) p.birthYear -= d; } s.health = 90; s.clock.fatigue = 10; };
    window.__kin = (role, gender, age, extra = {}) => { const p = person(role, age, gender, s.country); p.id = 'k429-' + role + '-' + s.people.length; Object.assign(p, extra); s.people.push(p); try { enrichPerson(p); } catch (e) {} p.alive = true; p.bond = extra.bond ?? 70; p.privateCash = extra.cash ?? 0; return p; };
    window.__car = (back = 36) => { const m = vehicleCatalog56.find(m => m.kind === 'car'); const v = { id: 'v429-' + s.clock.ticks, model: m.id, kind: 'car', owner: 'player', country: s.country, city: residenceCity(), area: s.housing.area, priceCountry: s.country, paidPrice: Math.round(c().cost * 1.5), boughtCondition: 80, condition: 80, year: s.year - 3, acquired: s.clock.ticks - back, status: 'owned', history: [], damage: null, unfunded: false, lastPay: s.clock.ticks }; transportState56().vehicles.push(v); transportState56().selected = v.id; return v; };
    window.__modal = () => document.querySelector('#modal')?.innerText || '';
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
  }, [seed, country, gender, age]);
  return { pg, ctx, errors };
}

(async () => {
  console.log((BASE ? 'BASE: без fixes429*.js, inflation294.js из ' + REF.slice(0, 8) : 'код: fixes429*.js') + (INF ? ' · INF=off' : ' · с индексом'));
  if (want(0)) {
    const ORD = require('./order_check');
    const order = ORD.scripts(INDEX0);
    const d = order.indexOf('fixes429-data.js'), j = order.indexOf('fixes429.js'), f20 = order.indexOf('fixes420.js'), f90 = order.indexOf('fixes27590-data.js'), k = order.indexOf('forks306.js');
    check(BASE || d > f20 && j === d + 1 && f90 > j && k > j && ORD.tail(order, j, f90), '0. fixes429-data.js и fixes429.js — после fixes420.js, перед fixes27590*.js и forks306.js', order.slice(d - 2, j + 3));
    const raw = D('offline-assets.json'), off = JSON.parse(raw);
    check(BASE || ['fixes429.js', 'fixes429-data.js'].every(x => off.includes(x)) && JSON.stringify(off) === raw && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: два файла, одна строка, по алфавиту');
    const cache = +((D('offline-worker.js').match(/life-offline-317\.(\d+)/) || [])[1] || 0);
    check(BASE || cache >= 269, '0. имя кэша — 317.269 и новее', cache);
    check(BASE || /build414=\{name:'\d+',title:'[^']+',cache:'317\.(\d+)'\}/.test(D('launch414-data.js')) && +D('launch414-data.js').match(/cache:'317\.(\d+)'/)[1] >= 269, '0. build414 — кэш 317.269 и новее');
    check(BASE || /LIVE_DATA = \{[^}]*'fixes429-data\.js'/.test(D('tools/text_audit.py')), '0. fixes429-data.js — в LIVE_DATA text_audit');
    check(BASE || /fixes429: 429/.test(D('tools/order_check.js')), '0. LATE.fixes429 = 429');
    check(BASE || /inflation294\.js\?v=(429|4[3-9]\d)/.test(INDEX0), '0. inflation294.js?v поднят');
    const src = BASE ? '' : D('fixes429.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
    check(BASE || src && !/Math\.random\s*\(/.test(src) && !/\(\?<[!=]/.test(src + D('fixes429-data.js')), '0. новый код случайных чисел игры не бросает, без lookbehind');
    check(BASE || src && !/^(let|var) /m.test(src), '0. верхних let/var нет');
    let audit = ''; try { audit = cp.execSync('python3 tools/text_audit.py', { cwd: ROOT, encoding: 'utf8' }); } catch (e) { audit = String(e.stdout || e); }
    check(BASE || !/fixes429/.test(audit), '0. text_audit: по fixes429 — 0', (audit.match(/.*fixes429.*/g) || []).slice(0, 4));
    check(BASE || /429 «Деньги и жильё: хвосты»/.test(D('CLAUDE.md').split('\n## ')[0]) && /хвосты с 429/.test(D('CLAUDE.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-429.txt')) && /verify429_money/.test(D('docs/handoff/release-suite.sh')), '0. CLAUDE.md (наверху и раздел), CHANGES-429.txt, release-suite');
  }

  // 6. Ряды 294 в песочнице (как verify2942_fx): привязка валюты.
  if (want(6)) {
    const CC = require('./lib/countries').ALL.slice();
    const ctx = { console, Math: Object.create(Math), window: {}, navigator: { webdriver: false } };
    ctx.Math.random = () => { ctx.rnd = (ctx.rnd || 0) + 1; return .5; };
    ctx.countries = Object.fromEntries(CC.map(cc => [cc, { name: cc, cost: 1000, wage: 2000, move: 500, tuition: 300, currency: '¤' }]));
    ctx.economy97 = { countries: Object.fromEntries(CC.map(cc => [cc, { fx: 1, salary: 100, cities: {} }])) };
    ctx.fxRates86 = Object.fromEntries(CC.map(cc => [cc, 1]));
    for (const f of ['start', 'monthlyFinance', 'advanceMonth', 'rollYear', 'cityExpenseFactor126', 'log', 'save', 'money']) ctx[f] = function () { return undefined; };
    ctx.fxRate86 = () => 1; ctx.economyLocal97 = v => v; ctx.economyCity97 = () => null; ctx.s = null;
    vm.createContext(ctx);
    const files = ['inflation294-data.js', 'inflation294.js'].concat(BASE ? [] : ['fixes429-data.js']);
    vm.runInContext(files.map(RD).join('\n;\n') + '\n;globalThis.__api={series294};', ctx);
    const A = ctx.__api, N = 300;
    let devNew = 0, devOld = 0, same = true, kz = [];
    for (let i = 0; i < N; i++) {
      const seed = 's429-' + i;
      const old = A.series294(seed, 'ae', 2022, 2022), neu = A.series294(seed, 'ae', 2022, 2022, 2022), mid = A.series294(seed, 'ae', 2022, 2022, 2060);
      devOld += old.shocks.filter(x => x.kind === 'deval').length; devNew += neu.shocks.filter(x => x.kind === 'deval').length;
      for (let y = 0; y <= 2060 - 2022; y++) if (Math.abs(mid.P[y] - old.P[y]) > 1e-9 || Math.abs(mid.F[y] - old.F[y]) > 1e-9) same = false;
      if (mid.shocks.some(x => x.kind === 'deval' && x.y >= 2060)) same = false;
      const K = A.series294(seed, 'kz', 2022, 2022, 2022); kz.push(K.shocks.filter(x => x.kind === 'deval' && x.y >= 2026 && x.y < 2086).length);
    }
    check(devOld > 0 && devNew === 0, '6. ОАЭ: девальваций по правилам 429 — 0 (без правил — ' + devOld + ' на ' + N + ' зёрен)', { devOld, devNew });
    check(same, '6. старое сохранение (b429 = 2060): ряды ОАЭ до 2060 те же, после — без девальваций');
    const mean = kz.reduce((a, b) => a + b, 0) / N, p4 = kz.filter(x => x >= 4).length / N;
    console.log('     Казахстан, девальваций за 2026–2085: в среднем ' + mean.toFixed(2) + ', 4 и больше — ' + (p4 * 100).toFixed(1) + '% жизней');
    check(mean < 1.5 && p4 < .05, '6. Казахстан: в среднем меньше 1,5 девальвации за 60 лет, 4+ — меньше 5% жизней', { mean, p4 });
  }

  const { chromium } = require('playwright');
  const browser = [1, 2, 3, 4, 5, 7, 8, 9, 10].some(want) ? await chromium.launch() : null;
  try {
    if (want(1)) {
      const run = async (index, country, ofw) => {
        const { pg, ctx, errors } = await page(browser, { on: false, index, seed: 4291, country, flags: ofw ? ['__ofw410On', '__money344On', '__fate334On'] : ['__money344On', '__fate334On'] });
        const r = await ev(pg, (ofw) => {
          __grow(30); s.cash = c().cost * 20; __car(36);
          if (ofw) { const P = __kin('Сестра', 'f', 33, { bond: 80 }); try { const z = st410(); z.init = s.clock.ticks - 1; const c0 = create410(P, s.clock.ticks, 'wait'); prepare410(c0, P, s.clock.ticks); c0.toFix = 'player'; c0.to = 'player'; } catch (e) {} }
          for (let i = 0; i < 36; i++) __month();
          return SNAP();
        }, ofw);
        await ctx.close(); return { r, errors };
      };
      for (const [cc, ofw] of [['ru', false], ['ph', true]]) {
        const a = await run(INDEX0, cc, ofw), b = await run(NO429, cc, ofw);
        check(!BASE && typeof a.r === 'string' && a.r === b.r, '1. без window.__fix429On — s побайтово как без файлов 429 (' + cc + ', 36 мес.)', typeof a.r === 'string' && typeof b.r === 'string' ? 'разные' : [a.r?.error, b.r?.error]);
        check(!a.errors.length, '1. ошибок страницы нет (' + cc + ')', a.errors.slice(0, 3));
      }
    }

    if (want(2)) {
      for (const cc of ['ru', 'br']) {
        const { pg, ctx, errors } = await page(browser, { country: cc, seed: 4292 });
        const r = await ev(pg, () => {
          __grow(30); __month();
          const mk = (back, home) => { const p = { id: 'h429-' + back + (home ? 'h' : ''), country: s.country, city: residenceCity(), area: s.housing.area, kind: 'flat', price: Math.round(c().cost * 8), rented: false, y294: s.year - back }; s.properties.push(p); if (home) { s.housing.propertyId = p.id; } return p; };
          const out = {};
          const sell = (p) => {
            const q = typeof saleTax429 === 'function' ? saleTax429(p) : { tax: 0 };
            const v = propertyValue(p) * .95; s.cash = c().cost * 30; const c0 = s.cash;
            sellMenu(p.id); const text = __modal();
            const b = [...document.querySelectorAll('#modal button')].find(b => /^Продать/.test(b.textContent.trim()) && !b.disabled);
            if (b) b.click(); if ($('#modal').open) closeModal();
            return { tax: q.tax, why: q.why, gone: !s.properties.some(x => x.id === p.id), got: Math.round(s.cash - c0), v: Math.round(v), text, rec: s.log[0]?.text || '' };
          };
          out.plain = sell(mk(2, false));
          out.long = sell(mk(6, false));
          out.home = sell(mk(4, true));
          s.housing.propertyId = null;
          return out;
        });
        if (r.error) { check(false, '2. продажа жилья (' + cc + ')', r); await ctx.close(); continue; }
        if (cc === 'ru' && !INF) {
          check(!BASE && r.plain.tax > 0 && r.plain.gone && Math.abs(r.plain.got - (r.plain.v - r.plain.tax)) <= 1 && r.plain.text.includes('Налог с продажи — '),
            '2. Россия, 2 года владения: налог с выгоды в окне = списание при продаже', r.plain);
          check(!BASE && /Налог с продажи жилья/.test(r.plain.rec), '2. запись о продаже называет налог', r.plain.rec);
          check(!BASE && r.long.tax === 0 && Math.abs(r.long.got - r.long.v) <= 1 && /Налога с продажи нет/.test(r.long.text), '2. владеете дольше 5 лет — налога нет, так и сказано', r.long);
          check(!BASE && r.home.tax === 0 && /живёте/.test(r.home.text), '2. своё жильё, в котором живёте 3+ года, — без налога', { tax: r.home.tax, text: r.home.text.slice(0, 300) });
        } else if (cc === 'ru') {
          check(!BASE && r.plain.tax === 0 && Math.abs(r.plain.got - r.plain.v) <= 1 && /не подорожало/.test(r.plain.text), '2. без индекса жильё не дорожает — «налога нет», деньги как раньше', r.plain);
        } else {
          check(!/Налог/.test(r.plain.text) && Math.abs(r.plain.got - r.plain.v) <= 1 && r.plain.gone, '2. Бразилия (строки нет) — окно и деньги как раньше', r.plain);
        }
        check(!errors.length, '2. ошибок страницы нет (' + cc + ')', errors.slice(0, 3));
        await ctx.close();
      }
    }

    if (want(3)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ph', seed: 4293, flags: ['__ofw410On', '__abroad402On'] });
      const r = await ev(pg, () => {
        if (typeof st410 !== 'function') return { none: true };
        __month(); __grow(30);
        const P = __kin('Сестра', 'f', 32, { bond: 85, cash: 1e6 });
        const z = st410(); if (z.init == null) z.init = s.clock.ticks - 1;
        const T = s.clock.ticks, c0 = create410(P, T, 'on'); c0.t0 = T - 1; c0.t1 = T + 14; c0.nAll = 1; c0.ren = false; c0.vac = 2; c0.fee = { amt: 0, by: 'self' };
        c0.d = 'ae'; c0.j = 'maid'; c0.inc = income410('ph', 'ae', 'maid'); c0.pay = Math.round(c0.inc * .55); wageMark410(c0); c0.toFix = 'player'; c0.to = 'player'; c0.part = .5;
        s.cash = c().cost * 6;
        __month();
        const sent0 = P.privateCash, hold = c0.hold;
        const F = forecast27514(6).map(x => Math.round(x.cash)), facts = [];
        const cash0 = s.cash;
        __month(); const got = s.cash - cash0;
        facts.push(Math.round(s.cash));
        for (let k = 1; k < 6; k++) { __month(); facts.push(Math.round(s.cash)); }
        return { hold, sent0, diff: F.map((v, i) => v - facts[i]), fee: c0.fee429 || 0, got1: c0.got || 0, net: typeof net429 === 'function' ? net429(c0, T + 2) : 1, bad: __bad() };
      });
      check(r && !r.none && !r.error && r.hold > 0 && r.fee > 0 && r.fee < r.got1 * .1 + r.fee, '3. перевод 410: комиссия и курс дня — до получателя доходит меньше отправленного', r);
      check(r && !r.error && r.diff && r.diff.every(x => Math.abs(x) <= 1) && !r.bad?.length, '3. прогноз полгода с переводами = факт', r);
      check(!errors.length, '3. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(4)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 4294 });
      const r = await ev(pg, () => {
        __grow(30); __month(); s.job = generateJob(); s.job.salary = Math.round(c().wage * 1.5); s.cash = c().cost * 20;
        try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {}
        __close(); s.cash = c().cost * 20;
        while (s.clock.month !== 9) __month();
        const v = __car(48);
        const on = vehicleCost56(v).total; window.__fix429On = 0; const off = vehicleCost56(v).total; window.__fix429On = 1;
        const F = forecast27514(6).map(x => Math.round(x.cash)), facts = [];
        for (let k = 0; k < 6; k++) { __month(); facts.push(Math.round(s.cash)); }
        const F2 = forecast27514(6).map(x => Math.round(x.cash)), facts2 = [];
        for (let k = 0; k < 6; k++) { __month(); facts2.push(Math.round(s.cash)); }
        const v2 = __car(0); const fresh = vehicleCost56(v2).total; window.__fix429On = 0; const fresh0 = vehicleCost56(v2).total; window.__fix429On = 1;
        return { on, off, diff: F.map((x, i) => x - facts[i]).concat(F2.map((x, i) => x - facts2[i])), fresh, fresh0, bad: __bad() };
      });
      if (INF) check(!r.error && Math.abs(r.on - r.off) < 1e-6, '4. без индекса содержание машины как раньше', r);
      else check(!BASE && !r.error && r.on > r.off, '4. страховка машины, купленной 4 года назад, — с ростом цен (больше, чем по цене покупки)', r);
      check(!r.error && Math.abs(r.fresh - r.fresh0) < 1e-6, '4. машина этого года — без надбавки', r);
      check(!r.error && r.diff.every(x => Math.abs(x) <= 1) && !r.bad.length, '4. прогноз 12 месяцев с машиной (через январь) = факт', r);
      check(!errors.length, '4. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(5)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 4295 });
      const r = await ev(pg, () => {
        __grow(30); for (let i = 0; i < 24; i++) __month();
        const br = petBreeds38.find(b => breederMarket179(b, s.country));
        const on = breederPrice98(br, s.country); window.__fix429On = 0; const off = breederPrice98(br, s.country); window.__fix429On = 1;
        return { on, off, b429: s.inf294?.b429, year: s.year, idx: typeof idx294 === 'function' ? idx294(s.country, 'p') : 1 };
      });
      if (INF) check(!r.error && r.on === r.off, '5. без индекса цена породы как раньше', r);
      else check(!BASE && !r.error && r.b429 === 2022 && r.on > r.off && Math.abs(r.on / r.off - r.idx) < .02, '5. цена породы у заводчика — с ценами страны с 2022 (новая жизнь)', r);
      check(!errors.length, '5. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(7)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 4297, flags: ['__fate334On', '__money344On'] });
      const r = await ev(pg, () => {
        __grow(40); __month();
        const mc = c().cost / 12, T = s.clock.ticks, z = st334();
        const loss = (cash, on) => { window.__fix429On = on; s.cash = cash; const c0 = s.cash; const zz = JSON.parse(JSON.stringify(z)); ownBlow334(zz, T, 'fraud'); window.__fix429On = 1; return Math.round(c0 - s.cash); };
        const rich = mc * 600, poor = mc * 10;
        const out = { richOn: loss(rich, 1), richOff: loss(rich, 0), poorOn: loss(poor, 1), poorOff: loss(poor, 0) };
        const P = __kin('Брат', 'm', 38, { bond: 80, cash: 0 });
        s.cash = rich; const aOn = askAmt344(P); window.__fix429On = 0; const aOff = askAmt344(P); window.__fix429On = 1;
        s.cash = rich; const wOn = (cats334().find(x => x[0] === 'fraud') || [0, 0])[1]; window.__fix429On = 0; const wOff = (cats334().find(x => x[0] === 'fraud') || [0, 0])[1]; window.__fix429On = 1;
        return { ...out, aOn, aOff, wOn, wOff, bad: __bad() };
      });
      check(!BASE && !r.error && r.richOn > r.richOff && r.richOn <= r.richOff * 4.01 && r.poorOn === r.poorOff, '7. мошенники 334: у богатого потеря больше (до ×4), у бедного — как раньше', r);
      check(!BASE && !r.error && r.aOn > r.aOff && r.wOn > r.wOff, '7. «просит в долг» 344 — сумма больше, мошенники среди ударов — чаще у богатого', r);
      check(!errors.length, '7. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(9)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ae', seed: 4299, age: '18' });
      const r = await ev(pg, () => {
        const out = [];
        for (let i = 0; i < 24; i++) {
          const row = {};
          for (const on of [0, 1]) {
            window.__fix429On = on; s = null; intro();
            const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
            set('country', 'ae'); set('startAge', '18'); set('gender', i % 2 ? 'm' : 'f'); set('name', '');
            if (window.__detBirth) __detBirth(42900 + i);
            start(); if (window.__detAfter) __detAfter();
            if ($('#modal').open) closeModal(); s.pending = []; s.clock.running = false;
            row['m' + on] = s.cash / (c().cost / 12); row['b' + on] = s.inf294?.b429 ?? null;
          }
          out.push(row);
        }
        window.__fix429On = 1;
        return out;
      });
      const bad = Array.isArray(r) ? r.filter(x => !(Math.abs(x.m1 - x.m0) <= Math.max(.05, Math.abs(x.m0) * .1))) : r;
      check(!BASE && Array.isArray(r) && r.every(x => x.b1 === 2022 && x.b0 == null) && !bad.length, '9. ОАЭ с 18: запас при старте в месяцах расходов — как без 429 (24 жизни), b429 = 2022', bad.slice ? bad.slice(0, 4) : bad);
      check(!errors.length, '9. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(10)) {
      const res = {};
      for (const cc of ['us', 'it', 'ru', 'de']) {
        const { pg, ctx, errors } = await page(browser, { country: cc, seed: 4300 });
        res[cc] = await ev(pg, () => {
          __grow(40); for (let i = 0; i < 12; i++) __month();
          const mk = (back, o = {}) => { const p = { id: 'h429-' + Math.random().toString(36).slice(2), country: s.country, city: residenceCity(), area: s.housing.area, kind: 'flat', price: Math.round(c().cost * 8), rented: false, y294: s.year - back, ...o }; s.properties.push(p); return p; };
          const out = {};
          const inh = mk(6, { familyRecord58: 'x', inh429: s.year - 1 });
          out.inh = saleTax429(inh); out.inhBuy = saleTax429(Object.assign({}, inh, { familyRecord58: null, inh429: null }));
          s.properties = s.properties.filter(p => p.id !== inh.id);
          const h = mk(4); s.housing.propertyId = h.id; out.home = saleTax429(h);
          const h2 = mk(4); out.homeOther = saleTax429(h); out.other = saleTax429(h2);
          s.properties = s.properties.filter(p => p.id !== h2.id); s.housing.propertyId = null;
          s.properties = s.properties.filter(p => p.id !== h.id);
          return out;
        });
        check(!res[cc].error, '10. ' + cc + ': расчёт без ошибок', res[cc]);
        check(!errors.length, '10. ошибок страницы нет (' + cc + ')', errors.slice(0, 3));
        await ctx.close();
      }
      if (!INF) {
        const R = res;
        check(!BASE && R.it.inh?.tax === 0 && /унаследованное/.test(R.it.inh.why || ''), '10. Италия: унаследованное жильё — без налога', R.it.inh);
        check(!BASE && R.us.inh?.gain < R.us.inhBuy?.gain, '10. США: унаследованное — выгода от стоимости на день наследования (меньше, чем от цены покупки)', [R.us.inh, R.us.inhBuy]);
        check(!BASE && R.us.home?.tax === 0, '10. США: своё жильё 2+ года, выгода ниже $250 тыс. — без налога', R.us.home);
        check(!BASE && R.ru.home?.tax === 0 && R.ru.homeOther?.tax > 0, '10. Россия: единственное жильё 3+ года — без налога, при втором жилье — налог', [R.ru.home, R.ru.homeOther]);
        check(!BASE && R.de.home?.tax === 0 && R.de.other?.tax > 0, '10. Германия: своё жильё — без налога при любом сроке, другое — до 10 лет с налогом', [R.de.home, R.de.other]);
      }
      {
        const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 4301 });
        const r = await ev(pg, () => {
          __grow(35); __month();
          const p = { id: 'hm429', country: s.country, city: residenceCity(), area: s.housing.area, kind: 'flat', price: Math.round(c().cost * 8), rented: true, y294: s.year - 2, mortgageId43: 'd429' };
          s.properties.push(p); s.debts.push({ id: 'd429', type: 'mortgage', country: s.country, balance: c().cost * 2, principal: c().cost * 2, rate: 10, payment: 1, term: 240, paid: 0, missed: 0, started: s.clock.ticks, mortgage43: { principalPaid: 0, interestPaid: 0, interest: 0, owed: 0, status: 'active', history: [] } });
          s.cash = 0;
          try { sellMenu(p.id); } catch (e) { return { err: String(e) }; }
          const b = [...document.querySelectorAll('#modal button')].find(b => /^Продать и рассчитаться/.test(b.textContent.trim()));
          const out = { disabled: !!b?.disabled, text: document.querySelector('#modal')?.innerText || '' };
          if ($('#modal').open) closeModal();
          return out;
        });
        check(!r.error && !r.err && r.disabled && !/На налог с продажи не хватает/.test(r.text), '10. серая кнопка продажи сданного жилья — без причины «налог»', r);
        check(!errors.length, '10. ошибок страницы нет (ипотека)', errors.slice(0, 3));
        await ctx.close();
      }
    }

    if (want(8)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 4298, flags: ['__fate334On', '__money344On', '__invest378On', '__ofw410On'] });
      const r = await ev(pg, () => { for (let i = 0; i < 27 * 12; i++) { __month(); if (s.dead) break; } return { age: s.age, bad: __bad(), b429: s.inf294?.b429 }; });
      check(!r.error && r.age >= 40 && !r.bad.length, '8. жизнь ru с 18 до 45 со всеми флагами — без NaN', r);
      check(!errors.length, '8. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }
  } finally { if (browser) await browser.close(); }
  console.log(`\nИтог: ${pass} ок, ${fail} не прошло`);
  process.exit(fail ? 1 : 0);
})();
