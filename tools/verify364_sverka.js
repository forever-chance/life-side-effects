// Проверки сборки 364 «Сверка №20» (fixes364-data.js, fixes364.js; точечно «364» — fixes2943-data.js, fixes2758.js,
// fixes27519.js, step363.js).
//   node tools/verify364_sverka.js          — с индексом цен 294
//   INF=off node tools/verify364_sverka.js  — без индекса
//   BASE=1 — index.html и правленые файлы из REF (по умолчанию 3e4fb0ca — сборка 363), fixes364*.js сняты: падает.
//   ONLY=1,2 — только разделы.
//  0. Подключение: порядок, ?v=364, офлайн-список, кэш 317.128, text_audit, order_check, release-suite, CHANGES, CLAUDE.md;
//     тесты-эталоны 360 и 362 сравнивают со сборкой до себя.
//  1. Казахстан, корзина 294.3: nu = .845, строки 25 других стран — как в REF.
//  2. Ближние перелёты Россия — Казахстан: 250 € вместо 850 €, поездка от 3 дней, своя машина; другие пары — как были.
//  3. Строки kz: дороги и гололёд 258.1 (roadRisk2758, ice2758), регион клиник 275.19 (region27519); 25 стран — как были.
//  4. 275.47: причина «дети в сводной семье» — ключ step (порядок, реплика, 275.84), 363 пишет его.
const fs = require('fs'), path = require('path'), cp = require('child_process'), vm = require('vm');
const { chromium } = require('playwright');
const ORD = require('./order_check.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const BASE = process.env.BASE === '1', REF = process.env.REF || '3e4fb0ca', INF = process.env.INF || '';
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',').map(Number)) : null;
const on = n => !ONLY || ONLY.has(n);
const rd = f => { try { return fs.readFileSync(path.join(ROOT, f), 'utf8'); } catch (e) { return null; } };
const git = f => { try { return cp.execSync('git show ' + REF + ':' + f, { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 28 }).toString(); } catch (e) { return null; } };
const CHANGED = ['fixes2943-data.js', 'fixes2758.js', 'fixes27519.js', 'step363.js', 'incidents56.js'];
const OVER = {};
if (BASE) { OVER['index.html'] = git('index.html'); for (const f of CHANGED) OVER[f] = git(f); }
const INDEX = BASE ? OVER['index.html'] : rd('index.html');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1200) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));

async function page(browser, country = 'ru', age = '30') {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.addInitScript(() => { let d = 1764000000000; Date.now = () => d++; });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, INF);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: INDEX, headers: { 'content-type': 'text/html' } });
    if (OVER[rel] != null) return r.fulfill({ status: 200, body: OVER[rel], headers: { 'content-type': 'text/javascript' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(([country, age]) => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    document.getElementById('country').value = country; document.getElementById('startAge').value = age;
    Math.random = seeded269(364); start();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal(); s.pending = []; s.clock.running = false;
    for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
    window.save = () => true;
  }, [country, age]);
  return { pg, ctx, errors };
}

(async () => {
  console.log((BASE ? 'BASE: index.html и правленые файлы из ' + REF : 'код: 364') + (INF === 'off' ? ' · INF=off' : ' · с индексом'));
  // ---------- 0. Подключение ----------
  if (on(0)) {
    const order = ORD.scripts(INDEX || '');
    const i = order.indexOf('fixes364.js'), d = order.indexOf('fixes364-data.js');
    check(d >= 0 && i === d + 1 && i > order.indexOf('step363.js') && i < order.indexOf('fixes27590-data.js') && i < order.indexOf('forks306.js'), '0. fixes364-data.js и fixes364.js — после step363.js, перед fixes27590*.js и forks306.js');
    const bad = ['fixes364-data.js', 'fixes364.js', ...CHANGED].filter(f => !new RegExp('src="' + f.replace(/\./g, '\\.') + '\\?v=(36[4-9]|3[7-9]\\d|[4-9]\\d\\d)"').test(INDEX || '')); /* 365: и новее (fixes364.js — 365); 376: сборки 374 и 376 тоже правили fixes2943-data.js и fixes27519.js */
    check(!bad.length, '0. ?v=364 у новых и правленых файлов', bad);
    const off = JSON.parse(rd('offline-assets.json') || '[]');
    check(!BASE && ['fixes364-data.js', 'fixes364.js'].every(f => off.includes(f)) && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: оба файла, по алфавиту');
    check(!BASE && /life-offline-317\.(12[89]|1[3-9]\d|[2-9]\d\d)'/.test(rd('offline-worker.js') || ''), '0. кэш life-offline-317.128 или новее');
    const ta = rd('tools/text_audit.py') || '';
    check(!BASE && /LIVE_DATA = \{[^}]*'fixes364-data\.js'/.test(ta) && /MARKUP_FILES = \{[^}]*'fixes364-data\.js'/.test(ta), '0. fixes364-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
    check(!BASE && /fixes364: 364/.test(rd('tools/order_check.js') || '') && /verify364_sverka/.test(rd('docs/handoff/release-suite.sh') || ''), '0. order_check LATE и release-suite');
    check(!BASE && fs.existsSync(path.join(ROOT, 'CHANGES-364.txt')) && /Сверка №20/.test(rd('docs/CLAUDE-full.md') || ''), '0. CHANGES-364.txt и раздел в CLAUDE.md');
    const src = (rd('fixes364.js') || '') + (rd('fixes364-data.js') || '');
    check(!BASE && !/\(\?<[=!]/.test(src) && !/Math\.random/.test(src) && !/^(let|var) /m.test(rd('fixes364.js') || ''), '0. без lookbehind, Math.random и верхних let/var');
    check(!BASE && /'ca2696e4'/.test(rd('tools/verify360_kz.js') || '') && /'e2430ca2'/.test(rd('tools/verify362_kz.js') || ''), '0. verify360 и verify362 сравнивают со сборкой до себя (не с origin/main)');
  }

  const browser = await chromium.launch();
  try {
    // ---------- 1–4 ----------
    const { pg, ctx, errors } = await page(browser, 'ru', '30');
    if (on(1)) {
      const ref = git('fixes2943-data.js'); const box = {};
      try { vm.runInNewContext(ref.replace(/^'use strict';/, '').replace(/\bconst inflation2943\s*=/, 'box.inflation2943='), { box }); } catch (e) {}
      const rows = await ev(pg, () => JSON.parse(JSON.stringify(inflation2943.rows)));
      const old = box.inflation2943?.rows || {};
      const same = Object.keys(old).filter(c => !require('./lib/countries').isNew(c) /* 365 */).every(c => JSON.stringify(old[c]) === JSON.stringify(rows[c]));
      check(rows.kz && rows.kz.nu === .845, '1. kz: nu корзины 294.3 — .845 (было .9)', rows.kz);
      check(same && Object.keys(old).length >= 25, '1. строки 25 других стран — как в ' + REF);
      const r = await ev(pg, () => ({ kz: countries.kz.cost, ru: countries.ru.cost }));
      check(r.kz > 0 && Number.isFinite(r.kz) && Number.isFinite(r.ru), '1. countries.kz.cost — число', r);
    }
    if (on(2)) {
      const r = await ev(pg, () => {
        const o = {}, d = c => ({ country: c, city: cities[c][0], days: 7, comfort: 'standard' });
        o.kz = travelFare86('kz', 'Алматы'); o.cn = travelFare86('cn', cities.cn[0]); o.de = travelFare86('de', cities.de[0]);
        o.dKz = travelDays52('kz'); o.dCn = travelDays52('cn'); o.dDe = travelDays52('de');
        o.gKz = typeof groupDays53 === 'function' ? groupDays53(d('kz')) : null;
        o.qKz = travelQuote52(d('kz'));
        // своя машина: подменяем транспорт на время проверки
        const V = { vehicle56, vehicleUsable56, vehicleModel56, journeyParty57 };
        vehicle56 = () => ({ kind: 'car', condition: 90, model: 'x' }); vehicleUsable56 = () => true; vehicleModel56 = () => ({ seats: 5 }); journeyParty57 = () => [];
        const car = c => carJourneyWhy57({ ...d(c), days: 14, journey57: { route: 'car', car: 'x', pets: [] } });
        try { o.carKz = car('kz'); o.carCn = car('cn'); } finally { Object.assign(window, V); vehicle56 = V.vehicle56; vehicleUsable56 = V.vehicleUsable56; vehicleModel56 = V.vehicleModel56; journeyParty57 = V.journeyParty57; }
        return o;
      });
      check(r.kz === 250 && r.cn === 850 && r.de === 250, '2. Россия → Казахстан: запасной перелёт 250 € (Китай — 850, Германия — 250, как были)', r);
      check(r.dKz?.includes(3) && !r.dCn?.includes(3) && r.dDe?.includes(3), '2. в Казахстан — поездка от 3 дней, в Китай — от 7, как была', r);
      check(r.gKz?.includes(3), '2. общая поездка (groupDays53) — тоже от 3 дней', r.gKz);
      check(Array.isArray(r.carKz) && !r.carKz.some(w => /на своей машине недоступна|не проехать/.test(w)) && r.carCn.some(w => /на своей машине недоступна|не проехать/.test(w)), '2. своя машина: в Казахстан можно, в Китай — нет', r);
      check(r.qKz > 0 && Number.isFinite(r.qKz), '2. цена поездки — число', r.qKz);
      // из Казахстана и из Германии
      const p2 = await page(browser, 'kz', '30');
      const k = await ev(p2.pg, () => ({ ru: travelFare86('ru', 'Москва'), de: travelFare86('de', cities.de[0]), cn: travelFare86('cn', cities.cn[0]), dRu: travelDays52('ru'), dDe: travelDays52('de') }));
      check(k.ru === 250 && k.de === 850 && k.cn === 250 && k.dRu?.includes(3) && !k.dDe?.includes(3), '2. из Казахстана: Россия — 250 € и от 3 дней, Германия — 850 €, Китай — 250 €', k);
      await p2.ctx.close();
      const p3 = await page(browser, 'de', '30');
      const g = await ev(p3.pg, () => ({ kz: travelFare86('kz', 'Алматы'), ru: travelFare86('ru', 'Москва'), dKz: travelDays52('kz') }));
      check(g.kz === 850 && g.ru === 250 && !g.dKz?.includes(3), '2. из Германии в Казахстан — как было (850 €, от 7 дней)', g);
      await p3.ctx.close();
    }
    if (on(3)) {
      const r = await ev(pg, () => ({ road: [...roadRisk2758], ice: [...ice2758], reg: { ...region27519 } }));
      check(r.road?.includes('kz') && r.ice?.includes('kz') && r.reg?.kz === 'as', '3. kz: опасные дороги, гололёд, регион клиник «as»', r);
      const old = git('fixes2758.js') || '', o27519 = git('fixes27519.js') || '';
      const mRoad = /const roadRisk2758=(\[[^\]]*\]),ice2758=(\[[^\]]*\])/.exec(old), mReg = /const region27519=(\{[^}]*\})/.exec(o27519);
      const oRoad = mRoad ? eval(mRoad[1]) : [], oIce = mRoad ? eval(mRoad[2]) : [], oReg = mReg ? eval('(' + mReg[1] + ')') : {};
      const NW = require('./lib/countries').isNew; /* 365: новые страны (kz и следующие) — из реестра */
      const ok = JSON.stringify(r.road.filter(c => !NW(c))) === JSON.stringify(oRoad) && JSON.stringify(r.ice.filter(c => !NW(c))) === JSON.stringify(oIce) && Object.keys(oReg).every(c => r.reg[c] === oReg[c]) && Object.keys(r.reg).filter(c => !(c in oReg)).includes('kz') && Object.keys(r.reg).filter(c => !(c in oReg)).every(NW);
      check(ok && oRoad.length, '3. у других стран строки — как в ' + REF);
    }
    if (on(4)) {
      const r = await ev(pg, () => {
        const o = { order: [...order27547], has: Array.isArray(partnerWhy27547.step) ? partnerWhy27547.step.length : 0, back: cfg27584?.back?.cause?.step };
        const P = person('Партнер', 32, 'm', s.country); P.city18 = residenceCity(); s.people.push(P); enrichPerson(P); P.role = 'Партнер'; P.alive = true; P.inner.strain = 10;
        withCause27547('step', rel, null, [P, { strain: 9 }]);
        o.why = JSON.parse(JSON.stringify(P.why27547 || []));
        o.main = mainWhy27547(P);
        o.reply = replyWhy27547('step', 'k364');
        return o;
      });
      const ki = r.order?.indexOf('kids');
      check(ki >= 0 && r.order[ki + 1] === 'step' && r.has === 3 && r.back < 0, '4. ключ step: после kids в order27547, три реплики, вес 275.84', r);
      check(r.why?.some(x => x[1] === 'step') && r.main === 'step', '4. напряжение с причиной step — главная причина партнёра «step»', r);
      check(/семь|дет/.test(r.reply || '') && /^«/.test(r.reply || ''), '4. реплика в разговоре о расставании — о сводной семье', r.reply);
      const src = BASE ? (OVER['step363.js'] || '') : (rd('step363.js') || '');
      check(/withCause27547\('step'/.test(src) && !/withCause27547\('kids'/.test(src), '4. 363: спор о воспитании пишет причину step (не kids)');
    }
    check(!errors.length, 'ошибок на странице нет', errors.slice(0, 5));
    await ctx.close();
  } finally { await browser.close(); }
  console.log('\n' + pass + ' ok, ' + fail + ' FAIL');
  process.exitCode = fail ? 1 : 0;
})();
