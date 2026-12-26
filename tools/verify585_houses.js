// Проверки сборки 585 «Цены домов в новых странах»: цены каталога домов houseCatalog41 — в валюте своей страны.
//   node tools/verify585_houses.js           — с индексом цен 294
//   INF=off node tools/verify585_houses.js   — без индекса
//   BASE=1 — house-catalog41.js из REF (по умолчанию bae2cc73 — сборка перед 585): цены поздних стран в евро — раздел 1 падает.
//   ONLY=0,1,2 — только эти разделы.
// Разделы: 0 — подключение (?v=585, кэш 317.459 и новее, CHANGES-585, CLAUDE.md);
// 1 — данные без браузера (vm): у каждой страны каталога цена метра и аренда — того же порядка, что у городов economy97
//     (в валюте страны); копия чужих картинок — в отношении расходов стран (countries[cc].cost), а не курсов в евро;
//     строки по картинкам homeArt95 — от расходов страны в её валюте; у каждой страны реестра есть строки каталога;
// 2 — браузер, ЮАР: stableHome59 (запасной путь — своё жильё без объявления) в рандах того же порядка, что объявления
//     housingQuote97, у всех стран каталога; старое сохранение — p.price и listing41 после открытия те же; прогноз сдачи = факт.
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process'), vm = require('vm');
const ROOT = path.resolve(__dirname, '..');
const BASE = process.env.BASE === '1', REF = process.env.REF || 'bae2cc73' /* 585: main перед 585 */, INF = process.env.INF || '';
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null, on = n => !ONLY || ONLY.has(String(n));
const git = f => { try { return cp.execSync('git show ' + REF + ':' + f, { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 28 }).toString(); } catch (e) { return null; } };
const local = f => fs.existsSync(path.join(ROOT, f)) ? fs.readFileSync(path.join(ROOT, f), 'utf8') : null;
const CAT = BASE ? git('house-catalog41.js') : local('house-catalog41.js');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const note = t => console.log('note ' + t);
// Порог: цена метра и аренда каталога к economy97 первого города — от 0,15 до 4 (у первых 14 стран 0,35–1,7, ошибка в валюте даёт 1/курс).
const LO = .15, HI = 4;
// Нигерия: строки ng чинит 582 (её пометка «582 по проверке» в house-catalog41.js); до слияния — только заметка.
const pending = cc => cc === 'ng' && !/582 по проверке/.test(CAT || '');

function loadData() {
  const ctx = { console, Math, JSON, Object, Array }; ctx.window = ctx; vm.createContext(ctx);
  const run = (t, f) => vm.runInContext(t.replace(/^(const|let) (\w+)\s*=/mg, 'var $2='), ctx, { filename: f });
  for (const f of ['countries-registry.js', 'expansion95.js', 'economy97.js']) run(local(f), f);
  const g = local('game.js'), a = g.indexOf('const countries={'), b = g.indexOf('const traits=');
  run(g.slice(a, b), 'game.js');
  run(CAT, 'house-catalog41.js');
  return { cat: vm.runInContext('houseCatalog41', ctx), eco: vm.runInContext('economy97', ctx), C: vm.runInContext('countries', ctx), E: vm.runInContext('expansion95', ctx), art: vm.runInContext('typeof homeArt95==="undefined"?[]:homeArt95', ctx), known: vm.runInContext('countryRegistry356.known', ctx) };
}
const med = a => a.slice().sort((x, y) => x - y)[a.length >> 1];
const srcOf = r => (String(r.image || '').match(/houses\/([a-z]{2})[_-]/) || [])[1];

(async () => {
  console.log((BASE ? 'BASE: house-catalog41.js из ' + REF : 'код: 585') + (INF === 'off' ? ' · INF=off' : ' · с индексом'));
  // ---------- 0. Подключение ----------
  if (on(0)) {
    const html = local('index.html') || '';
    check(!BASE && /src="house-catalog41\.js\?v=(58[5-9]|59\d|[6-9]\d\d)"/.test(html), '0. ?v=585 у house-catalog41.js');
    check(require('./lib/ver454').cache(local('offline-worker.js') || '', 459), '0. кэш life-offline-317.459 или новее');
    const claude = local('CLAUDE.md') || '';
    check(!BASE && /Цены домов в новых странах с 585/.test(claude), '0. CLAUDE.md: раздел «Цены домов в новых странах»');
    check(!BASE && !!local('CHANGES-585.txt'), '0. CHANGES-585.txt');
    check(!/\(\?<[=!]/.test(CAT || ''), '0. house-catalog41.js — без lookbehind');
  }
  // ---------- 1. Данные без браузера ----------
  if (on(1)) {
    const { cat, eco, C, E, art, known } = loadData();
    const by = {}; for (const r of cat) (by[r.country] ??= []).push(r);
    // 1а. Уровень: цена метра и аренда в валюте страны — как у городов economy97 (Сербия — в евро: economyLocal97 делит на курс).
    const bad = [], pend = [];
    for (const [cc, rows] of Object.entries(by)) {
      const prof = eco.countries[cc]; if (!prof) { bad.push(cc + ': нет economy97'); continue; }
      const [, rent, m2] = Object.values(prof.cities)[0], k = cc === 'rs' ? 1 / prof.fx : 1;
      const buy = med(rows.map(r => (r.purchase[0] / r.area[0] + r.purchase[1] / r.area[1]) / 2)) / (m2 * k);
      const rq = med(rows.map(r => { const a = (r.area[0] + r.area[1]) / 2; return (r.rent[0] + r.rent[1]) / 2 / (rent * k * Math.pow(a / 45, .72)); }));
      const ok = buy >= LO && buy <= HI && rq >= LO && rq <= HI, line = cc + ' покупка ×' + buy.toFixed(3) + ', аренда ×' + rq.toFixed(3);
      if (!ok) (pending(cc) ? pend : bad).push(line);
    }
    check(!bad.length, '1. цены каталога у ' + Object.keys(by).length + ' стран — в валюте страны (к economy97 от ' + LO + ' до ' + HI + ')', bad);
    if (pend.length) note('ждут 582: ' + pend.join('; '));
    // 1б. Копии чужих картинок: цены × отношение расходов стран в их валютах (в пределах трёх раз — у kz, ar, pe, mn рынок свой).
    const cp2 = [], pend2 = [];
    for (const [cc, rows] of Object.entries(by)) {
      const own = rows.filter(r => srcOf(r) && srcOf(r) !== cc); if (!own.length) continue;
      const s0 = srcOf(own[0]), base = Object.fromEntries((by[s0] || []).map(r => [r.image, r]));
      const q = med(own.filter(r => base[r.image]).map(r => r.purchase[1] / base[r.image].purchase[1]));
      const want = C[cc].cost / C[s0].cost, x = q / want, line = cc + ' от ' + s0 + ': цены ×' + q.toFixed(3) + ', расходы ×' + want.toFixed(3);
      if (!(x >= 1 / 3 && x <= 3)) (pending(cc) ? pend2 : cp2).push(line);
    }
    check(!cp2.length, '1. копии домов другой страны — × отношение расходов стран в их валютах (cost / cost), не курсов в евро', cp2);
    if (pend2.length) note('ждут 582: ' + pend2.join('; '));
    // 1в. Строки по картинкам homeArt95 (поздние 11 и копии ae, ph, nz): annual = расходы страны в её валюте, без деления на курс.
    const tier = { low: .7, mid: 1, high: 1.45 }, f = [];
    for (const r of cat) {
      const a = art.find(x => x.image === r.image); if (!a || !tier[a.tier] || pending(r.country)) continue;
      const want = Math.round((a.kind === 'flat' ? 13 : 20) * C[r.country].cost * tier[a.tier]);
      if (Math.abs(r.purchase[1] / want - 1) > .01) f.push(r.id + ' ' + r.purchase[1] + ' ≠ ' + want);
    }
    check(art.length > 0 && !f.length, '1. дома по картинкам homeArt95 — от расходов страны в её валюте (' + art.length + ' картинок)', f.slice(0, 8));
    // 1г. У каждой страны реестра есть строки каталога (новая страна — строки по образцу и тот же множитель).
    const miss = known.filter(cc => !(by[cc] || []).length);
    check(!miss.length, '1. у каждой страны реестра есть дома в каталоге (' + known.length + ')', miss);
  }
  // ---------- 2. Браузер ----------
  if (on(2)) {
    const { chromium } = require('playwright');
    const det = require('./det27567.js');
    const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
    const browser = await chromium.launch();
    try {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
      await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; window.__countries357All = true; }, INF);
      await ctx.route('**/*', r => {
        const u = new URL(r.request().url());
        if (u.hostname !== 'game.local') return r.abort();
        const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
        if (rel === 'offline-game.js') return r.fulfill({ status: 200, body: '', headers: { 'content-type': 'text/javascript' } });
        if (rel === 'house-catalog41.js') return r.fulfill({ status: 200, body: CAT, headers: { 'content-type': 'text/javascript' } });
        const f = path.join(ROOT, rel);
        if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
        r.fulfill({ status: 200, body: fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
      });
      await det.install(ctx, { seed: 585 });
      const pg = await ctx.newPage(); const errors = [];
      pg.on('pageerror', e => errors.push(String(e.message)));
      await pg.goto('http://game.local/index.html');
      await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
      const r = await pg.evaluate(([LO, HI, pend]) => {
        try { localStorage.clear(); } catch (e) {}
        s = null; intro();
        const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
        set('country', 'za'); set('startAge', '18'); set('gender', 'f'); set('name', '');
        if (window.__detBirth) __detBirth(585);
        start(); if (window.__detAfter) __detAfter();
        try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
        if ($('#modal').open) closeModal();
        s.pending = []; s.clock.running = false;
        for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
        const out = { bad: [], pend: [] };
        // 2а. stableHome59 (своё жильё без объявления, дом близкого) — в валюте страны, того же порядка, что объявления housingQuote97.
        for (const cc of [...new Set(houseCatalog41.map(x => x.country))]) {
          const city = cities[cc][0], q = stableHome59(cc, city, 'suburb', 'v585:' + cc, 'flat');
          const l = q && housingQuote97(cc, city, 'suburb', q.areaM2, .5);
          if (!q || !l) { out.bad.push(cc + ': нет'); continue; }
          const ix = typeof idx294 === 'function' && !window.__inf294Off ? idx294(cc, 'h') : 1; /* каталог — в деньгах 2021 года, объявления — с индексом жилья 294 */
          const kb = q.purchase * ix / l.purchase, kr = q.rent * ix / l.rent;
          const line = cc + ' покупка ×' + kb.toFixed(3) + ', аренда ×' + kr.toFixed(3);
          if (!(kb >= LO && kb <= HI && kr >= LO && kr <= HI)) (pend.includes(cc) ? out.pend : out.bad).push(line);
        }
        // 2б. Жильё без объявления (прежняя покупка) в Йоханнесбурге — currentHome59 даёт ему listing41, сдача — от аренды каталога.
        s.age = 30; s.cash = 5e7; ensureHome();
        const city = cities.za[0];
        const home = { id: 'v585-home', country: 'za', city, area: 'suburb', kind: 'flat', price: 900000, rented: false };
        const rent = { id: 'v585-rent', country: 'za', city, area: 'suburb', kind: 'flat', price: 800000, rented: true };
        s.properties.push(home, rent);
        Object.assign(s.housing, { country: 'za', city, area: 'suburb', mode: 'own', active: true, propertyId: home.id, occupant: null });
        rent.listing41 = stableHome59('za', city, 'suburb', rent.id, 'flat');
        currentHome59();
        out.homeListing = !!home.listing41; out.homeRent = home.listing41 && home.listing41.rent;
        out.listingRent = housingQuote97('za', city, 'suburb', rent.listing41.areaM2, .5).rent;
        // 2в. Прогноз сдачи = факт: строка «Сдаёте жильё» на ближайший месяц и то, что месяц начислил (база налога 266 — 92%).
        const row = at27514(1, () => lines27514().inc.find(x => x.id === 'rentout'));
        out.fc = row ? row.v : null;
        const t0 = tax266().rent;
        if ($('#modal').open) closeModal(); s.pending = []; advanceMonth(); s.pending = []; if ($('#modal').open) closeModal();
        out.fact = (tax266().rent - t0) / .92;
        // 2г. Старое сохранение: цена и объявление уже купленного жилья после открытия — те же.
        const keep = JSON.stringify(s.properties.map(p => [p.id, p.price, p.listing41 && p.listing41.purchase, p.listing41 && p.listing41.rent]));
        save(); if (typeof flushSave264 === 'function') flushSave264();
        const id = s.saveId; s = null; loadCharacter(id);
        out.same = JSON.stringify(s.properties.map(p => [p.id, p.price, p.listing41 && p.listing41.purchase, p.listing41 && p.listing41.rent])) === keep;
        return out;
      }, [LO, HI, ['ng'].filter(pending)]);
      check(!r.bad.length, '2. stableHome59 у всех стран каталога — в валюте страны (к объявлениям от ' + LO + ' до ' + HI + ')', r.bad);
      if (r.pend.length) note('ждут 582: ' + r.pend.join('; '));
      check(r.homeListing && r.homeRent > r.listingRent * LO, '2. жильё без объявления в ЮАР: аренда по каталогу — в рандах (' + Math.round(r.homeRent) + ' при объявлениях около ' + Math.round(r.listingRent) + ')', r);
      check(r.fc > 0 && Math.abs(r.fc - r.fact) < 1, '2. прогноз сдачи жилья = факт (' + Math.round(r.fc) + ' / ' + Math.round(r.fact) + ')', r);
      check(r.same, '2. старое сохранение: цена и объявление купленного жилья после открытия не меняются');
      check(!errors.length, '2. без ошибок страницы', errors.slice(0, 3));
    } finally { await browser.close(); }
  }
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
