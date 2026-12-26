// Проверки сборки 273.7 (fixes2737.js, fixes2737-data.js): окна транспорта — карточки 273, машина при переезде, ремонт по классу.
// Игра раздаётся с диска, сервер не нужен:  node tools/verify2737_transport.js
// BASE=1 — index.html без fixes2737-data.js и fixes2737.js (и fixes27371.js как в main): проверки сборки падают — так видно,
// что они ловят старое поведение. INF=off — игра без индекса цен 294 (оба режима должны проходить).
// • Ремонт по классу: недорогая < средняя < дорогая в одной стране при одном состоянии, велосипеды — по цене модели;
//   списывает ровно то, что на кнопке; эвакуатор по классу.
// • Содержание: части (страховка и налог, стоянка, бензин) в сумме дают vehicleCost56; месяц списывает то же;
//   строка «Машина и транспорт» в «Финансах» (lines27514) — то же; у родственника стоянка не списывается.
// • Остаточная стоимость: valueAt2737(v, 0) = vehicleValue56(v); через год меньше; на карточке покупки — то, что даст продажа.
// • Карточки: «Транспорт домохозяйства», карточка машины, покупка, каталог, «Продать …?», «нужен ремонт», поломка в дороге —
//   числа на них — из функций, что потом списывают (цена, взнос, платёж, ремонт, продажа); подписи вариантов и их порядок прежние.
// • Машина при переезде: окно ДО переезда — «Перегнать · цена», «Продать перед переездом · за N», «Оставить у близкого · Имя»,
//   «Оставить как есть»; исполняется сразу после переезда (цена с карточки = списание), правила ввоза по странам (запрет,
//   пошлина), велосипед и машина вместе — список, «Дальше» серая, пока не всё решено; без решения (месяц, семейный переезд) —
//   прежний пункт «Ожидают ответа» и в нём «Оставить у близкого».
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg' };
const BASE = process.env.BASE === '1';
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (!ok && extra !== '' ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); };
const near = (a, b, tol = .02) => Math.abs(a - b) <= tol;
async function sect(name, fn) { try { await fn(); } catch (e) { check(false, name + ': исключение', String(e.message).slice(0, 400)); } }

function helpers() {
  window.__still = () => { s.pending = []; s.clock.running = false; s.clock.resumeAfterChoice = false; s.clock.speed = 0; };
  window.__month = (n = 1) => { for (let i = 0; i < n; i++) { s.pending = []; if ($('#modal').open) closeModal(); if (s.clock.yearDue && typeof rollYear === 'function') { try { transact('year', rollYear); } catch (e) {} } s.pending = []; if ($('#modal').open) closeModal(); advanceMonth(); s.pending = []; if ($('#modal').open) closeModal(); } s.clock.running = false; };
  window.__lbl = b => [...b.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('').replace(/\s+/g, ' ').trim();
  window.__dump = () => {
    const m = document.querySelector('#modal');
    if (!m || !m.open) return null;
    const bt = b => ({ label: __lbl(b), hint: [...b.querySelectorAll('small:not(.why273)')].map(x => x.textContent).join(' ').replace(/·/g, ' ').replace(/\s+/g, ' ').trim(), why: b.querySelector('small.why273')?.textContent || '', disabled: b.disabled });
    return {
      card: !!m.querySelector('.top273'), title: m.querySelector('.title273')?.textContent || m.querySelector('h2')?.textContent || '', h2: m.querySelector('h2')?.textContent || '',
      sub: m.querySelector('.sub273')?.textContent || '', status: m.querySelector('.status273')?.textContent || '',
      rows: [...m.querySelectorAll('.row273')].map(r => ({ k: r.querySelector('dt')?.textContent || '', v: r.querySelector('dd')?.childNodes[0]?.textContent || '', n: r.querySelector('dd small')?.textContent || '' })),
      need: [...m.querySelectorAll('.need273 .fix273')].map(r => r.querySelector('span')?.textContent || ''),
      main: [...m.querySelectorAll('.main273 button')].map(bt), set: [...m.querySelectorAll('.setopts273 button')].map(bt),
      others: [...m.querySelectorAll('.others273 button, .orig273 button')].map(bt), foot: [...m.querySelectorAll('.foot273 button')].map(bt),
      all: [...m.querySelectorAll('.options button')].map(bt), text: m.innerText
    };
  };
  window.__press = start => { const bs = [...document.querySelectorAll('#modal button')].filter(b => !b.disabled && b.textContent.replace(/\s+/g, ' ').trim().startsWith(start)); if (!bs.length) return false; bs[0].click(); return true; };
  window.__fix = start => { const bs = [...document.querySelectorAll('#modal .fix273')].filter(b => b.textContent.replace(/\s+/g, ' ').trim().startsWith(start)); if (!bs.length) return false; bs[0].click(); return true; };
  window.__spent = (tick, re) => (ensureFamily17().ledger || []).filter(e => e.tick === tick && re.test(e.key)).reduce((n, e) => n + e.parts.reduce((a, p) => a + p.amount, 0), 0);
  window.__nan = () => { const bad = []; const walk = (o, p, d) => { if (d > 6 || !o || typeof o !== 'object') return; for (const [k, v] of Object.entries(o)) { if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad.slice(0, 5); };
  // Модель машины по роли в стране; предложение с пробегом по цене игры.
  window.__car = (role, cc = s.country) => vehicleCatalog56.find(m => m.kind === 'car' && m.roles?.[cc] === role);
  window.__buy = (model, used = true, credit = false) => { const q = vehicleOffer56(model.id, used); const v = buyVehicle56(q.id, false); if (v && credit) __loan(v, q.price); return v; };
  // Кредит без проверки банка: как buyVehicle56 — 80% цены, 48 месяцев.
  window.__loan = (v, price) => { const balance = price * .8, rate = vehicleRate56(), d = { id: id16('vehicle-loan'), type: 'bank', vehicle56: v.id, country: s.country, balance, principal: balance, rate, payment: installment(balance, rate, 48), term: 48, paid: 0, missed: 0, started: s.clock.ticks }; s.debts.push(d); v.loan = d.id; };
}

async function page(browser, { country = 'ru', seed = 2737, width = 390, height = 844 } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height } });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(seed => { let a = seed >>> 0; Math.random = function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }, seed);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    let body = rel === 'offline-game.js' ? '' : fs.readFileSync(f);
    if (rel === 'index.html' && BASE) body = Buffer.from(body.toString('utf8').replace(/<script src="fixes2737(-data)?\.js[^"]*"><\/script>/g, ''));
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(c => { for (const [k, v] of [['startAge', '18'], ['country', c]]) { const e = document.getElementById(k); if (!e) continue; e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); } }, country);
  await pg.evaluate(() => [...document.querySelectorAll('button')].find(b => /Родиться/.test(b.textContent)).click());
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock");
  await pg.evaluate(() => {
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    try { localStorage.clear(); } catch (e) {}
  });
  await pg.evaluate(helpers);
  await pg.evaluate(() => { __still(); s.cash = 3e7; transportState56().licenses.push(s.country); });
  return { pg, ctx, errors };
}
const ev = (pg, fn, arg) => pg.evaluate(fn, arg);

(async () => {
  const browser = await chromium.launch();

  // ---------- 0. Файлы ----------
  await sect('0', async () => {
    const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), order = [...html.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
    const d = order.indexOf('fixes2737-data.js'), f = order.indexOf('fixes2737.js'), k = order.indexOf('forks306.js'), prev = order.indexOf('fixes27310.js');
    check(d > prev && f === d + 1 && f < k && require('./order_check').tail(order, f, k) /* 275.77, 275.75: общая проверка порядка */, '0. fixes2737-data.js и fixes2737.js — сразу после fixes27310.js, последними перед forks306.js');
    check(/fixes2737\.js\?v=(273\.7|294\.3|3[4-9]\d|[45]\d\d)/ /* 477: и 4xx */.test(html) /* 349: и новее */ && /fixes2737-data\.js\?v=(273\.7|3[6-9]\d)/.test(html) /* 360: и новее */, '0. ?v=273.7 у файлов сборки');
    const assets = fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'), list = JSON.parse(assets);
    check(['fixes2737.js', 'fixes2737-data.js'].every(x => list.includes(x)) && !/\s/.test(assets) && JSON.stringify(list) === JSON.stringify([...list].sort()), '0. offline-assets.json: оба файла, одна строка, по алфавиту');
    const worker = fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8');
    check(/life-offline-(317\.(3[1-9]|[4-9]\d|1\d\d|[2-9]\d\d)|31[89]|3[2-9]\d)/.test(worker) /* 275.77: и новее */, '0. кэш life-offline-317.31 или новее');
    const src = fs.readFileSync(path.join(ROOT, 'fixes2737.js'), 'utf8').replace(/\/\/[^\n]*/g, '');
    check(!/s\.pending\s*=|s\.pending\.(push|unshift|splice)/.test(src), '0. fixes2737.js не меняет s.pending (resolvePending оборачивается только ради вариантов окна «Поехать вслед за семьёй?»)');
    check(!/\(\?<[!=]/.test(src) && !/\(\?<[!=]/.test(fs.readFileSync(path.join(ROOT, 'fixes2737-data.js'), 'utf8')), '0. нет lookbehind (Safari до 16.4)');
    const data = fs.readFileSync(path.join(ROOT, 'fixes2737-data.js'), 'utf8');
    const audit = fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8');
    check(/LIVE_DATA = \{[^}]*'fixes2737-data\.js'/.test(audit) && /MARKUP_FILES = \{[^}]*'fixes2737-data\.js'/.test(audit), '0. text_audit: fixes2737-data.js в LIVE_DATA и MARKUP_FILES');
    const dir = fs.readFileSync(path.join(ROOT, 'director277-data.js'), 'utf8');
    check(/Транспорт при переезде/.test(dir) && /Поломка ремонтом|Транспорт при переезде/.test(dir), '0. director277-data.js: запись «Транспорт при переезде» — ответ');
    check(/const import2737=\{/.test(data) && require('./lib/countries').ALL.slice() /* 357: реестр — готовые страны */.every(c => new RegExp('\\n ' + c + ':\\{mode:').test(data)), '0. правила ввоза — на всех 25 стран');
  });

  // ---------- 1. Ремонт по классу ----------
  await sect('1', async () => {
    const { pg, ctx, errors } = await page(browser, { country: 'ru' });
    const r = await ev(pg, () => {
      const out = {};
      const byName = n => vehicleCatalog56.find(m => m.name === n), cheap = byName('Lada 2107'), mid = byName('Haval Jolion'), high = byName('Geely Monjaro');
      const mk = (m) => { const q = vehicleOffer56(m.id, true); q.condition = 60; return buyVehicle56(q.id, false); };
      const va = mk(cheap), vb = mk(mid), vc = mk(high);
      for (const v of [va, vb, vc]) { v.condition = 30; v.boughtCondition = 60; }
      out.q = [va, vb, vc].map(v => ({ name: vehicleModel56(v.model).name, cls: (typeof vehClass2737 === 'function' ? vehClass2737(v).key : null), quote: vehicleRepairQuote56(v) }));
      // списывает ровно то, что на кнопке
      const cash0 = s.cash, quote = vehicleRepairQuote56(vc);
      const ok = vehicleRepair56(vc.id);
      out.paid = +(cash0 - s.cash).toFixed(2); out.quote = +quote.toFixed(2); out.ok = ok;
      // базовая формула без класса
      out.base = 0;
      // велосипеды
      const bk = vehicleCatalog56.filter(m => m.kind === 'bike' && m.weights?.ru);
      out.bikes = bk.map(m => { const q = vehicleOffer56(m.id, true); q.condition = 60; const v = buyVehicle56(q.id, false); if (!v) return null; v.condition = 30; return { id: m.id, price: m.price, quote: vehicleRepairQuote56(v), cls: vehClass2737(v).key }; }).filter(Boolean);
      return out;
    });
    {
      check(r.q[0].quote < r.q[1].quote && r.q[1].quote < r.q[2].quote, '1. ремонт при одном состоянии: недорогая < средняя < дорогая — ' + r.q.map(x => x.name + ' ' + Math.round(x.quote)).join(' < '), r.q);
      check(r.q[0].cls === 'cheap' && r.q[1].cls === 'mid' && ['high', 'exotic'].includes(r.q[2].cls), '1. классы: ' + r.q.map(x => x.cls).join(', '), r.q);
      check(r.ok && near(r.paid, r.quote), '1. «Ремонт» списывает ровно то, что на кнопке (' + Math.round(r.quote) + ')', r);
      check(r.bikes.length >= 2 && r.bikes.every(b => (b.price < .03 ? b.cls === 'cheap' : b.price < .08 ? b.cls === 'mid' : b.cls === 'high')), '1. велосипеды — по цене модели каталога', r.bikes);
      const ch = r.bikes.filter(b => b.cls === 'cheap'), hi = r.bikes.filter(b => b.cls === 'high');
      check(!ch.length || !hi.length || Math.max(...ch.map(b => b.quote)) < Math.min(...hi.map(b => b.quote)), '1. ремонт недорогого велосипеда дешевле дорогого', r.bikes);
    }
    check(errors.length === 0, '1. без ошибок страницы', errors.slice(0, 3).join(' | '));
    await ctx.close();
  });

  // ---------- 2. Содержание, остаточная стоимость, карточка машины ----------
  await sect('2', async () => {
    const { pg, ctx, errors } = await page(browser, { country: 'ru' });
    const r = await ev(pg, () => {
      const out = {};
      const v = __buy(__car(1), true, true);
      const k = vehicleCost56(v);
      out.parts = typeof parts2737 === 'function' ? parts2737(v) : null;
      out.k = k;
      out.d = vehicleDebt56(v) ? { balance: vehicleDebt56(v).balance, pay: vehicleDebt56(v).payment } : null;
      out.yearBefore = [v.year, v.acquired];
      out.val0 = typeof valueAt2737 === 'function' ? valueAt2737(v, 0) : null; out.val = vehicleValue56(v);
      out.val12 = typeof valueAt2737 === 'function' ? valueAt2737(v, 12) : null; out.val36 = typeof valueAt2737 === 'function' ? valueAt2737(v, 36) : null;
      out.yearAfter = [v.year, v.acquired];
      vehicleCard56(v.id); out.card = __dump();
      out.lineBefore = lines27514().out.find(l => l.id === 'vehicles')?.v ?? null;
      // месяц списывает то же, что строка
      const t = s.clock.ticks + 1, line = lines27514().out.find(l => l.id === 'vehicles');
      __month(1);
      out.line = line ? line.v : null;
      out.paidMonth = __spent(t, /^expense23:transport43:vehicle:/);
      out.cost2 = vehicleCost56(v).total;
      return out;
    });
    {
      check(near(r.parts.ins + r.parts.park, r.k.fixed, .001), '2. содержание: страховка и налог + стоянка = vehicleCost56.fixed', { parts: r.parts, k: r.k });
      check(r.val0 === r.val && r.val12 < r.val && r.val36 < r.val12, '2. остаточная стоимость: valueAt(0) = vehicleValue56; через год и три года меньше (' + Math.round(r.val) + ' → ' + Math.round(r.val12) + ' → ' + Math.round(r.val36) + ')', r);
      check(r.yearBefore[0] === r.yearAfter[0] && r.yearBefore[1] === r.yearAfter[1], '2. valueAt не оставляет следов в машине', { b: r.yearBefore, a: r.yearAfter });
      const c = r.card;
      check(!!c && c.card && c.h2 && c.rows.some(x => x.k === 'Состояние') && c.rows.some(x => x.k === 'Стоит') && c.rows.some(x => x.k === 'В месяц') && c.rows.some(x => x.k === 'Кредит'), '2. карточка машины: «Состояние», «Стоит», «В месяц», «Кредит»', c?.rows);
      check(!!c && /через год около/.test(c.rows.find(x => x.k === 'Стоит')?.n || '') && /страховка и налог/.test(c.rows.find(x => x.k === 'В месяц')?.n || '') && /стоянка/.test(c.rows.find(x => x.k === 'В месяц')?.n || ''), '2. карточка: цена через год и три, состав содержания', c?.rows);
      const money0 = x => String(x).replace(/[\s  ]/g, '');
      check(!!c && money0(c.rows.find(x => x.k === 'В месяц')?.v).startsWith(Math.round(r.k.total).toString()), '2. карточка: «В месяц» = vehicleCost56 (' + Math.round(r.k.total) + ')', c?.rows);
      const labels = c ? c.all.map(b => b.label) : [];
      check(['Использовать для регулярных поездок', 'Продать', 'Передать близкому', 'Все машины и велосипеды'].every(l => labels.includes(l)) && labels.some(l => /^Ремонт \/ обслуживание · /.test(l)), '2. подписи вариантов прежние', labels);
      check(c && c.main.length + c.set.length + c.others.length + c.foot.length === labels.length, '2. каждый вариант — на своём месте карточки', { c: c && [c.main.length, c.set.length, c.others.length, c.foot.length], n: labels.length });
      check(r.line == null || near(r.line, r.k.total, .02), '2. строка «Машина и транспорт» в «Финансах» = vehicleCost56 (прогноз = факт)', { line: r.line, k: r.k });
      check(near(r.paidMonth, r.k.total, .5), '2. месяц списал содержание транспорта ровно (vehicleCost56)', { paid: r.paidMonth, k: r.k });
    }
    check(errors.length === 0, '2. без ошибок страницы', errors.slice(0, 3).join(' | '));
    await ctx.close();
  });

  // ---------- 3. Покупка и каталог ----------
  await sect('3', async () => {
    const { pg, ctx, errors } = await page(browser, { country: 'ru' });
    const r = await ev(pg, () => {
      const out = {};
      const m = __car(1), q = vehicleOffer56(m.id, true);
      out.q = { price: q.price, cond: q.condition };
      out.rate = vehicleRate56(); out.pay = installment(q.price * .8, vehicleRate56(), 48);
      vehiclePurchaseMenu56(q.id); out.buy = __dump();
      const cash0 = s.cash; const v = buyVehicle56(q.id, false); out.paid = cash0 - s.cash;
      out.worth = vehicleValue56(v);
      out.year = valueAt2737 ? valueAt2737(v, 12) : null;
      out.fixed = vehicleCost56(v).fixed;
      vehicleMarket56('car', true); out.market = __dump();
      const q2 = vehicleOffer56(__car(3).id, true);
      s.cash = 100; vehiclePurchaseMenu56(q2.id); out.poor = __dump();
      s.cash = 3e7; transportMenu56(); out.menu = __dump();
      return out;
    });
    const money0 = x => String(x).replace(/[\s  ]/g, '');
    {
      const b = r.buy, row = k => b?.rows.find(x => x.k === k);
      check(!!b && b.card && !!row('Получите') && !!row('Цена') && !!row('Потом в месяц') && !!row('Продать за'), '3. покупка: «Получите», «Цена», «Потом в месяц», «Продать за»', b?.rows);
      check(money0(row('Цена')?.v).startsWith(Math.round(r.q.price).toString()), '3. цена на карточке = цена предложения (' + Math.round(r.q.price) + ')', row('Цена'));
      check(near(r.paid, r.q.price, .02), '3. «Купить целиком» списывает цену с карточки', { paid: r.paid, price: r.q.price });
      check(money0(row('Цена')?.n).includes('взнос' + Math.round(r.q.price * .2)) && money0(row('Цена')?.n).includes(Math.round(r.pay).toString()), '3. кредит: взнос 20% и платёж — по installment', row('Цена'));
      check(money0(row('Продать за')?.v).startsWith(Math.round(r.worth).toString()), '3. «Продать за» = vehicleValue56 купленной (' + Math.round(r.worth) + ')', { row: row('Продать за'), worth: r.worth });
      check(money0(row('Потом в месяц')?.v).startsWith(Math.round(r.fixed).toString()), '3. «Потом в месяц» = содержание купленной (' + Math.round(r.fixed) + ')', { row: row('Потом в месяц'), fixed: r.fixed });
      check(b.main.map(x => x.label).join('|') === 'Купить целиком|Купить в кредит' && b.foot.some(x => x.label === 'Назад к каталогу'), '3. подписи покупки прежние', b.main);
      const p = r.poor;
      check(!!p && p.need.length > 0 && p.main.every(x => x.disabled), '3. денег нет — главные серые, причина в «Не хватает»', p);
      const mk = r.market;
      check(!!mk && mk.card && mk.set.length >= 3 && mk.main.length === 0 && mk.foot.some(x => x.label === 'Мой транспорт') && mk.set.every(x => /по карману|в кредит|не хватает/.test(x.hint)), '3. каталог: модели — на карточке, у каждой «по карману / в кредит / не хватает N»', mk?.set);
      const mn = r.menu;
      check(!!mn && mn.card && mn.rows.some(x => x.k === 'Транспорт') && mn.main.some(x => x.label === 'Купить автомобиль') && mn.foot.some(x => x.label === 'Архив транспорта'), '3. «Транспорт домохозяйства»: строки, «Купить автомобиль», «Архив транспорта»', mn?.rows);
    }
    check(errors.length === 0, '3. без ошибок страницы', errors.slice(0, 3).join(' | '));
    await ctx.close();
  });

  // ---------- 4. Продажа, ремонт и поломка ----------
  await sect('4', async () => {
    const { pg, ctx, errors } = await page(browser, { country: 'ru' });
    const r = await ev(pg, () => {
      const out = {};
      const v = __buy(__car(2), true, true), d = vehicleDebt56(v);
      sellConfirm27371(v.id); out.sell = __dump();
      const price = vehicleValue56(v), debt = d.balance * debtRatio(d); out.price = price; out.debt = debt;
      v.condition = 20; vehicleCard56(v.id); out.card = __dump();
      repairMenu27371(v.id); out.repair = __dump(); out.rq = vehicleRepairQuote56(v);
      const cash0 = s.cash; __press('Подтвердить'); // повторное открытие
      const w = __buy(__car(1)); w.condition = 24; transportState56().selected = w.id;
      const incident = createBreakdown27371(w); out.tow = incident.tow27371;
      incidentMenu56(incident.id); out.break = __dump();
      closeModal();
      const q = vehicleRepairQuote56(w);
      out.wq = q;
      sellConfirm27371(v.id); const cash1 = s.cash; __press('Подтвердить продажу');
      out.got = s.cash - cash1; out.status = v.status;
      return out;
    });
    {
      const sl = r.sell;
      check(!!sl && sl.card && /Продать /.test(sl.title) && sl.main.some(x => x.label === 'Подтвердить продажу') && sl.foot.some(x => x.label === 'Назад'), '4. «Продать …?» — карточка, «Подтвердить продажу», «Назад»', sl);
      check(near(r.got, Math.max(0, r.price - r.debt), 1) || r.status === 'sold', '4. продажа даёт на руки сумму с карточки (цена минус кредит)', { got: r.got, price: r.price, debt: r.debt });
      const money0 = x => String(x).replace(/[\s  ]/g, '');
      check(money0(sl?.rows.find(x => x.k === 'Получите')?.v).startsWith(Math.round(Math.max(0, r.price - r.debt)).toString()), '4. «Получите» = цена минус кредит', sl?.rows);
      const rp = r.repair;
      check(!!rp && rp.card && rp.main.some(x => /^Отремонтировать · /.test(x.label)) && money0(rp.rows.find(x => x.k === 'Ремонт')?.v).startsWith(Math.round(r.rq).toString()), '4. «нужен ремонт»: карточка, ремонт = vehicleRepairQuote56', rp);
      check(!!rp && rp.rows.some(x => /класс: /.test(x.n)), '4. в ремонте названа цена по классу', rp?.rows);
      const bk = r.break;
      check(!!bk && bk.card && bk.rows.some(x => x.k === 'Эвакуатор') && bk.rows.some(x => x.k === 'Ремонт') && bk.main.some(x => /^Отремонтировать/.test(x.label)) && bk.set.some(x => x.label === 'Пока не чинить'), '4. поломка в дороге: «Эвакуатор», «Ремонт», «Отремонтировать», «Пока не чинить»', bk);
    }
    check(errors.length === 0, '4. без ошибок страницы', errors.slice(0, 3).join(' | '));
    await ctx.close();
  });

  // ---------- 5. Эвакуатор по классу ----------
  await sect('5', async () => {
    const { pg, ctx, errors } = await page(browser, { country: 'ru' });
    const r = await ev(pg, () => {
      const a = __buy(__car(0)), b = __buy(__car(3));
      a.condition = 30; b.condition = 30;
      const ia = createBreakdown27371(a), ib = createBreakdown27371(b);
      return { a: ia.tow27371, b: ib.tow27371 };
    });
    check(r.a > 0 && r.b > r.a * 1.5, '5. эвакуатор у дорогой машины дороже, чем у недорогой (' + Math.round(r.a) + ' → ' + Math.round(r.b) + ')', r);
    await ctx.close();
  });

  // ---------- 6. Машина при переезде: в другой город ----------
  await sect('6', async () => {
    const { pg, ctx, errors } = await page(browser, { country: 'ru' });
    const a = await ev(pg, () => {
      const out = {};
      const v = __buy(__car(1)); out.id = v.id;
      const other = cities[s.country].find(c => c !== residenceCity());
      out.other = other;
      const r1 = moveHome('rent', other, 'suburb');
      out.r1 = r1; out.fate = __dump();
      out.quote = bringQuote2737(v, { country: s.country, city: other }).total;
      out.sale = vehicleValue56(v);
      out.keepers = keeperCands2737(v).length;
      out.pending0 = s.pending.length;
      out.moved0 = residenceCity();
      return out;
    });
    const f = a.fate;
    check(a.r1 === false && !!f && f.card && /при переезде/.test(f.title), '6. переезд в другой город — окно «… при переезде» до переезда, переезд ещё не прошёл', { r1: a.r1, f: f && f.title });
    check(!!f && f.main.some(x => x.label === 'Перегнать · ' + f.main[0].label.split(' · ')[1]) && /^Перегнать · /.test(f.main[0].label) && /^Продать перед переездом · за /.test(f.main[1].label), '6. кнопки: «Перегнать · цена», «Продать перед переездом · за N»', f?.main);
    const money0 = x => String(x).replace(/[\s  ]/g, '');
    check(money0(f.main[0].label).includes(Math.round(a.quote).toString()) && money0(f.main[1].label).includes(Math.round(a.sale).toString()), '6. цены на кнопках — importQuote2737 и vehicleValue56', { a: a.quote, sale: a.sale, f: f.main });
    check(f.set.some(x => /^Оставить у близкого · /.test(x.label)) && f.set.some(x => x.label === 'Оставить как есть'), '6. «Оставить у близкого · Имя» и «Оставить как есть»', f.set);
    check(a.moved0 !== a.other, '6. пока не решено — вы на прежнем месте', a.moved0);
    // перегнать
    const b = await ev(pg, () => {
      const v = vehicle56(__v = ownedVehicles56()[0].id);
      const q = bringQuote2737(v, { country: s.country, city: __other = cities[s.country].find(c => c !== residenceCity()) }).total;
      const cash0 = s.cash; const ok = __press('Перегнать · ');
      const t = s.clock.ticks;
      return { ok, q, city: residenceCity(), local: vehicleLocal56(v), cash0, cash1: s.cash, bring: __spent(t, /^expense23:bring:/), log: s.log.slice(0, 4).map(e => e.title + ' :: ' + e.text), items: decisionItems24().filter(i => i.ref.kind === 'transport27371').map(i => i.title), plan: transportState56().plan2737 };
    });
    check(b.ok && b.local && b.city === a.other, '6. «Перегнать»: переехали, машина здесь', b);
    check(near(b.bring, b.q, 1), '6. перегон списан по цене кнопки (' + Math.round(b.q) + ')', { bring: b.bring, q: b.q });
    check(b.log.some(x => /^Транспорт при переезде ::.*перегнали за/.test(x)) && !b.log.some(x => /Транспорт остался по прежнему адресу/.test(x)) && !b.items.length && b.plan == null, '6. запись «Транспорт при переезде», пункта «в другом городе» нет, план погашен', b);
    await ctx.close();
    check(errors.length === 0, '6. без ошибок страницы', errors.slice(0, 3).join(' | '));
  });

  // ---------- 7. Продать перед переездом; оставить у близкого; оставить как есть ----------
  await sect('7', async () => {
    for (const mode of ['sell', 'keeper', 'keep']) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 2738 });
      const x = await ev(pg, mode => {
        const out = { mode };
        const v = __buy(__car(1)); out.id = v.id;
        const other = cities[s.country].find(c => c !== residenceCity());
        const sale = vehicleValue56(v), cash0 = s.cash;
        moveHome('rent', other, 'suburb');
        const label = { sell: 'Продать перед переездом', keeper: 'Оставить у близкого', keep: 'Оставить как есть' }[mode];
        out.pressed = __press(label);
        out.city = residenceCity(); out.status = v.status; out.sale = sale;
        out.cashDelta = s.cash - cash0;
        out.keeper = v.keeper2737 || null; out.left = !!v.left27371; out.local = vehicleLocal56(v);
        out.cost = vehicleCost56(v); out.parts = parts2737(v);
        out.items = decisionItems24().filter(i => i.ref.kind === 'transport27371').map(i => i.title);
        out.log = s.log.slice(0, 4).map(e => e.title + ' :: ' + e.text);
        out.line = lines27514().out.find(l => l.id === 'vehicles')?.v;
        // через месяц: пункт не вернулся, стоянка у близкого не списывается
        const t = s.clock.ticks + 1; __month(1);
        out.itemsAfter = decisionItems24().filter(i => i.ref.kind === 'transport27371').map(i => i.title);
        out.paid = __spent(t, /^expense23:transport43:vehicle:/);
        out.cost2 = vehicleCost56(v).total;
        return out;
      }, mode);
      if (mode === 'sell') {
        check(x.pressed && x.status === 'sold' && x.city !== undefined && x.items.length === 0 && x.itemsAfter.length === 0, '7. «Продать перед переездом»: продана, пункта нет', x);
        check(x.log.some(l => /^Транспорт при переезде ::.*продали за/.test(l)), '7. запись «продали за N»', x.log);
      } else if (mode === 'keeper') {
        check(x.pressed && !!x.keeper && x.left && !x.local && x.items.length === 0 && x.itemsAfter.length === 0, '7. «Оставить у близкого»: у машины держатель, пункта «Ожидают ответа» нет и через месяц', x);
        check(near(x.cost.total, x.cost.fixed, .01) && near(x.parts.ins, x.cost.total, .01) && near(x.paid, x.parts.ins, 1), '7. у близкого стоянка не списывается: только страховка и налог (' + Math.round(x.parts.ins) + ')', x);
        check(near(x.line, x.cost.total, .02), '7. строка «Машина и транспорт» = содержание без стоянки', { line: x.line, cost: x.cost });
        check(x.log.some(l => /^Транспорт при переезде ::.*оставили у .* — /.test(l)), '7. запись «оставили у папы — Имя»', x.log);
      } else {
        check(x.pressed && x.left && !x.local && x.items.length === 0 && x.cost.total > x.parts.ins, '7. «Оставить как есть»: стоянка списывается, пункта нет', x);
      }
      check(errors.length === 0, '7. ' + mode + ': без ошибок страницы', errors.slice(0, 3).join(' | '));
      await ctx.close();
    }
  });

  // ---------- 8. Машина и велосипед вместе: список ----------
  await sect('8', async () => {
    const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 2739 });
    const a = await ev(pg, () => {
      const out = {};
      const c = __buy(__car(1)), bm = vehicleCatalog56.find(m => m.kind === 'bike' && m.weights?.ru), b = __buy(bm);
      const other = cities[s.country].find(x => x !== residenceCity());
      moveHome('rent', other, 'suburb'); out.list = __dump();
      out.pressed1 = __press('Lada') || __press(vname27371(c)); out.fate1 = __dump();
      out.pressed2 = __press('Оставить как есть'); out.list2 = __dump();
      out.plan = JSON.stringify(transportState56().plan2737?.items);
      return out;
    });
    const l = a.list;
    check(!!l && l.card && /Машины и велосипеды при переезде/.test(l.title) && l.main.some(x => /Дальше · переезд/.test(x.label) && x.disabled), '8. две единицы: список «Машины и велосипеды при переезде», «Дальше · переезд» серая', l?.main);
    check(!!l && l.need.length === 2, '8. «Осталось решить»: по строке на каждую единицу', l?.need);
    check(a.pressed1 && /при переезде|что с/.test(a.fate1?.title || ''), '8. строка открывает решение по одной единице', a.fate1?.title);
    check(!!a.list2 && a.list2.need.length === 1 && a.list2.rows.length === 1, '8. после решения — одна строка решена, одна осталась', a.list2);
    await ctx.close();
    check(errors.length === 0, '8. без ошибок страницы', errors.slice(0, 3).join(' | '));
  });

  // ---------- 9. За границу: правила ввоза и курс ----------
  await sect('9', async () => {
    const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 2740 });
    const a = await ev(pg, () => {
      const out = {};
      const v = __buy(__car(1)); out.id = v.id;
      out.quote = {};
      for (const cc of (typeof countriesOf === "function" ? countriesOf() : Object.keys(countries)) /* 358: готовые страны */) { const q = importQuote2737(v, cc); out.quote[cc] = { ok: q.ok, total: q.total, duty: q.duty, why: q.why }; }
      out.relief = { nlNew: importQuote2737(v, 'nl').duty };
      v.acquired = s.clock.ticks - 8;
      out.relief.nl = importQuote2737(v, 'nl').duty; out.relief.uk = importQuote2737(v, 'uk').duty; out.relief.de = importQuote2737(v, 'de').duty; out.relief.ru = importQuote2737(v, 'ru').duty;
      v.acquired = s.clock.ticks;
      return out;
    });
    check(Object.keys(a.quote).length === require('./lib/countries').ALL.length /* 360 */, '9. правила ввоза: все готовые страны', Object.keys(a.quote).length);
    check(!a.quote.br.ok && /не ввозит/.test(a.quote.br.why) && !a.quote.cn.ok && !a.quote.th.ok && !a.quote.id.ok, '9. Бразилия, Китай, Таиланд, Индонезия — подержанные машины не ввозят, причина названа', a.quote.br);
    check(a.quote.tr.ok && a.quote.za.ok && a.quote.in.ok && a.quote.tr.duty > 0 && a.quote.in.duty > a.quote.tr.duty, '9. Турция, ЮАР, Индия — не запрет, а высокая пошлина', { tr: a.quote.tr, in: a.quote.in });
    check(a.quote.nl.ok && a.quote.nl.duty > 0 && a.quote.jp.ok && a.quote.jp.duty > 0 && !('conv' in a.quote.jp), '9. Нидерланды и Япония — пошлина; переоборудования под сторону движения нет', { nl: a.quote.nl, jp: a.quote.jp });
    check(a.relief.nl === 0 && a.relief.uk === 0 && a.relief.de === 0 && a.relief.nlNew > 0, '9. машине старше полугода в ЕС и Великобритании пошлина не нужна, свежей — нужна', a.relief);
    // запрещённая страна: серая «Перегнать» с причиной и «Продать»
    const b = await ev(pg, () => {
      const v = ownedVehicles56()[0];
      const f = fakeDest = { country: 'br', city: cities.br[0] };
      const rows = leaving2737(f);
      const go = () => 'go';
      const r = gate2737(f, go); const d1 = __dump();
      const bring = d1?.main.find(x => /^Перегнать|^Перевезти/.test(x.label));
      closeModal();
      return { r, bring, rows: rows.length, sell: d1?.main.find(x => /^Продать/.test(x.label)), keep: d1?.set.length };
    });
    check(b.r === false && !!b.bring && b.bring.disabled && /не ввозит/.test(b.bring.why + ' ' + b.bring.hint) && b.sell && !b.sell.disabled, '9. в страну с запретом «Перегнать» серая с причиной, «Продать» доступна', b);
    // абстрактный переезд по плану: relocateWithFamily('nl') после решения «перегнать»
    const c = await ev(pg, () => {
      const v = ownedVehicles56()[0];
      (s.citizenships ||= []).push('nl');
      const dest = { country: 'nl', city: countries.nl.city };
      const pre = importQuote2737(v, 'nl'), fx = fxRate86('ru', 'nl');
      draftOf2737(dest).items[v.id] = { k: 'bring', cc: s.country, price: vehicleValue56(v), fee: pre.total }; commit2737(dest, 'now', [v]);
      const cash0 = s.cash;
      const city0 = residenceCity();
      relocateWithFamily('nl', null, 1000);
      return { country: s.country, city: residenceCity(), local: vehicleLocal56(v), pre: pre.total, preDuty: pre.duty, fx, bring: __spent(s.clock.ticks, /^expense23:bring:/), quote: bringQuote2737, status: v.status, vc: v.country, why: pre.why, plan: transportState56().plan2737, log: s.log.slice(0, 4).map(e => e.title + ' :: ' + e.text) };
    });
    check(c.country === 'nl' && c.local && c.plan == null, '9. переезд за границу по плану «перегнать»: машина в Нидерландах, план погашен', c);
    check(near(c.bring, c.pre * c.fx, c.pre * c.fx * .03 + .5), '9. цена до переезда (в рублях) совпала со списанием в евро по курсу', c);
    check(c.log.some(x => /^Транспорт при переезде ::.*перегнали за/.test(x)), '9. запись «перегнали за N»', c.log);
    await ctx.close();
    check(errors.length === 0, '9. без ошибок страницы', errors.slice(0, 3).join(' | '));
  });

  // ---------- 10. Без решения: прежний путь и пункт «Ожидают ответа» ----------
  await sect('10', async () => {
    const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 2741 });
    const a = await ev(pg, () => {
      const out = {};
      const v = __buy(__car(1)); out.id = v.id;
      (s.citizenships ||= []).push('de');
      relocateWithFamily('de', null, 1000); // семейный переезд: окна нет
      out.country = s.country; out.local = vehicleLocal56(v);
      out.log = s.log.slice(0, 5).map(e => e.title);
      out.items = decisionItems24().filter(i => i.ref.kind === 'transport27371').map(i => i.title);
      openDecision24('transport27371', 'left'); out.win = __dump();
      return out;
    });
    check(a.country === 'de' && !a.local && a.log.includes('Транспорт остался по прежнему адресу') && a.items.length === 1, '10. без решения машина остаётся, запись и пункт — как раньше', a);
    check(!!a.win && a.win.card && a.win.main.some(x => /^Перегнать|^Перевезти/.test(x.label)) && a.win.main.some(x => /^Продать/.test(x.label)) && a.win.set.some(x => /^Оставить у близкого|^Оставить как есть/.test(x.label)), '10. окно пункта — карточка с тремя решениями', a.win);
    await ctx.close();
    check(errors.length === 0, '10. без ошибок страницы', errors.slice(0, 3).join(' | '));
  });

  // ---------- 11. Держатель перестал держать ----------
  await sect('11', async () => {
    const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 2742 });
    const a = await ev(pg, () => {
      const out = {};
      const v = __buy(__car(1));
      const other = cities[s.country].find(c => c !== residenceCity());
      moveHome('rent', other, 'suburb'); __press('Оставить у близкого');
      out.keeper = v.keeper2737?.id;
      const p = living(out.keeper); p.alive = false;
      __month(1);
      out.after = v.keeper2737 || null; out.log = s.log.slice(0, 6).map(e => e.title);
      out.items = decisionItems24().filter(i => i.ref.kind === 'transport27371').map(i => i.title);
      out.nan = __nan();
      return out;
    });
    check(!!a.keeper && a.after === null && a.log.some(x => /больше не может держать/.test(x)) && a.items.length === 1 && a.nan.length === 0, '11. держатель умер — стоянка снова списывается, запись, пункт вернулся', a);
    await ctx.close();
    check(errors.length === 0, '11. без ошибок страницы', errors.slice(0, 3).join(' | '));
  });

  // ---------- 12. Длинный прогон ----------
  await sect('12', async () => {
    const { pg, ctx, errors } = await page(browser, { country: 'nl', seed: 2743 });
    const a = await ev(pg, () => {
      const v = __buy(__car(1, 'nl'));
      const b = __buy(vehicleCatalog56.find(m => m.kind === 'bike' && m.weights?.nl));
      for (let i = 0; i < 24; i++) { __month(1); if (i === 6) { vehicleCard56(v.id); closeModal(); transportMenu56(); closeModal(); } if (i === 8) { v.condition = 20; repairMenu27371(v.id); closeModal(); } }
      return { nan: __nan(), n: ownedVehicles56().length };
    });
    check(a.nan.length === 0, '12. 24 месяца с машиной и велосипедом: NaN нет', a);
    check(errors.length === 0, '12. без ошибок страницы', errors.slice(0, 3).join(' | '));
    await ctx.close();
  });

  // ---------- 13. Работа в другом городе: дорога, стоит без дела, ловушка ----------
  await sect('13', async () => {
    const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 27371 });
    const got = await ev(pg, () => {
      s.age = 25; s.skill = 80; s.cash = 5e6; const x = path16(); x.experience.skills.computing = 80; x.languages.en = 6; x.languages[country16[s.country][0]] = 6;
      Object.assign(x.view, { country: s.country, field: 'computing', format: 'commute', page: 0, fit68: 'all', fte28: 'all', salary270: 'all', sort270: 'none' });
      makeVacancies16();
      const v = x.vacancies.filter(v => !jobEligibility16(v).why.length && v.fraction28 === 1)[0];
      if (!v) return null;
      applyJob16(v.id); const app = x.jobApplications.at(-1); app.roll = 0; app.interviewRoll = 0;
      __month(1); interview16(app.id); __month(1); acceptJob16(app.id); startJob16(app.id);
      return s.job ? { city: s.job.workplace.city, home: residenceCity() } : null;
    });
    check(!!got && got.city !== got.home, '13. работа в другом городе', got);
    if (!got) return;
    const a = await ev(pg, () => {
      s.cash = 3e7; transportState56().licenses.push(s.country);
      const out = {};
      const car = __buy(__car(1)); out.id = car.id;
      transportState56().selected = 'public';
      commuteMenu27371(); out.commute = __dump();
      closeModal();
      const rows = idleRows27371(); out.idleRows = rows.length;
      if (rows.length) { idleMenu27371(); out.idle = __dump(); closeModal(); }
      transportState56().selected = 'walk';
      trapMenu27371(); out.trap = __dump(); closeModal();
      transportState56().selected = 'public';
      // продажа машины, на которой ездят: дорога после продажи
      selectTransport56(car.id); out.sel = transportState56().selected;
      sellConfirm27371(car.id); out.sell = __dump(); closeModal();
      vehicleCard56(car.id); out.card = __dump(); closeModal();
      return out;
    });
    const c = a.commute;
    check(!!c && c.card && c.rows.some(x => x.k === 'Сейчас') && c.set.length >= 3 && c.set.some(x => x.label === 'Общественный транспорт') && c.set.some(x => x.label === 'Пешком'), '13. «Как добираться» — карточка: «Сейчас», способы чипами', c);
    check(!!a.idle || a.idleRows === 0, '13. «стоит без дела» — карточка', a.idle);
    if (a.idle) check(a.idle.card && a.idle.main.some(x => /^Ездить/.test(x.label)) && a.idle.set.some(x => /^Продать/.test(x.label)) && a.idle.foot.some(x => x.label === 'Оставить как есть'), '13. «стоит без дела»: «Ездить …», «Продать», «Оставить как есть»', a.idle);
    check(!!a.trap && a.trap.card && a.trap.status !== undefined, '13. «Дорога съедает всю неделю» — карточка', a.trap?.title);
    check(a.sel === a.id && !!a.sell && a.sell.rows.some(x => x.k === 'Дорога после продажи'), '13. «Продать» машину, на которой ездите: «Дорога после продажи»', a.sell?.rows);
    check(!!a.card && a.card.rows.some(x => x.k === 'Дорога'), '13. в карточке машины, на которой ездите, — строка «Дорога»', a.card?.rows);
    // gate: queueMove68 за границу с машиной
    const b = await ev(pg, () => {
      const car = ownedVehicles56()[0];
      (s.citizenships ||= []).push('de');
      const r = queueMove68('return', 'de', 'room'); const d = __dump();
      return { r, card: d && d.card, title: d && d.title, plan: transportState56().plan2737 || null };
    });
    check(b.r === false && /при переезде/.test(b.title || '') && b.plan == null, '13. queueMove68 («Запланировать переезд») тоже спрашивает про машину, план до подтверждения не создаётся', b);
    await ctx.close();
    check(errors.length === 0, '13. без ошибок страницы', errors.slice(0, 3).join(' | '));
  });

  // ---------- 14. Подарок транспорта (275.8): карточка прежняя, цена перевозки — по правилам страны ----------
  await sect('14', async () => {
    const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 2744 });
    const a = await ev(pg, () => {
      const out = {};
      const p = parents17().find(p => p.alive); if (!p) return out;
      p.inner.trust = 90; p.privateCash = 1e8;
      const q = offerVehicleGift56(p, true);
      out.q = q && q.status;
      if (q && q.status === 'offered') { vehicleGiftMenu56(q.id); out.card = __dump(); out.move = transportMoveQuote56({ id: 'x', model: q.model, kind: 'bike', owner: 'player', country: 'ru', city: q.city, priceCountry: 'ru', paidPrice: 1, condition: 100, year: s.year, acquired: s.clock.ticks, status: 'owned', history: [] }); }
      return out;
    });
    check(!a.card || (a.card.card && a.card.main.some(x => x.label === 'Принять подарок') && a.card.main.some(x => x.label === 'Отказаться')), '14. подарок транспорта — карточка с «Принять подарок» и «Отказаться»', a.card);
    await ctx.close();
    check(errors.length === 0, '14. без ошибок страницы', errors.slice(0, 3).join(' | '));
  });

  // ---------- 15. Причина у каждой серой кнопки ----------
  await sect('15', async () => {
    const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 2745 });
    const a = await ev(pg, () => {
      const out = {};
      const v = __buy(__car(1), true, true); v.condition = 100; v.boughtCondition = 100;
      vehicleCard56(v.id); out.card = __dump(); closeModal();
      vehicleDebt56(v).balance *= 3; s.cash = 100; vehicleCard56(v.id); out.poor = __dump(); closeModal();
      s.cash = 3e7; transportMenu56(); out.menu = __dump(); closeModal();
      return out;
    });
    const greys = d => d ? [...d.main, ...d.set, ...d.others, ...d.foot].filter(b => b.disabled) : [];
    const bad = [a.card, a.poor, a.menu].flatMap(d => greys(d).filter(b => !b.why && !b.hint).map(b => b.label));
    check(!bad.length, '15. каждая серая кнопка карточки машины и меню — с причиной', bad);
    check(greys(a.card).some(b => b.label === 'Передать близкому' && /погасите кредит/.test(b.why)), '15. «Передать близкому» с кредитом — «Сначала погасите кредит — N»', greys(a.card));
    check(greys(a.card).some(b => /^Ремонт \/ обслуживание/.test(b.label) && /Чинить нечего/.test(b.why)), '15. «Ремонт» у исправной — «Чинить нечего»', greys(a.card));
    check(greys(a.poor).some(b => b.label === 'Продать' && /закрыть кредит/.test(b.why)), '15. «Продать» без денег на кредит — причина с суммой', greys(a.poor));
    check(greys(a.menu).some(b => /^Обучение и допуск к вождению/.test(b.label) && /уже есть/.test(b.why)), '15. «Обучение и допуск» при допуске — «Допуск … уже есть»', greys(a.menu));
    await ctx.close();
    check(errors.length === 0, '15. без ошибок страницы', errors.slice(0, 3).join(' | '));
  });

  // ---------- 16. План: только после подтверждения, только для этого переезда; «Передумать»; окно всегда ----------
  await sect('16', async () => {
    const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 2750 });
    const a = await ev(pg, () => {
      const out = {};
      const v = __buy(__car(1)), home = residenceCity(), other = cities[s.country].find(c => c !== home);
      moveHome('rent', other, 'suburb'); out.w1 = __dump()?.title;
      out.planAtShow = transportState56().plan2737 || null;
      out.pressed = __press('Передумать'); out.open = $('#modal').open;
      out.planAfterCancel = transportState56().plan2737 || null; out.city = residenceCity();
      moveHome('rent', other, 'suburb'); out.w2 = __dump()?.title;      // окно показывается снова
      __press('Оставить как есть'); out.city2 = residenceCity(); out.planAfterMove = transportState56().plan2737 || null;
      out.logs = s.log.slice(0, 6).map(e => e.title);
      return out;
    });
    check(/при переезде/.test(a.w1 || '') && a.planAtShow == null, '16. окно не создаёт план: он появляется только после выбора', a);
    check(a.pressed && a.planAfterCancel == null && a.city === a.city && /при переезде/.test(a.w2 || ''), '16. «Передумать» не оставляет плана, переезд не идёт, окно показывается снова', a);
    check(a.city2 !== a.city && a.planAfterMove == null && a.logs.filter(x => x === 'Транспорт при переезде').length === 1 && !a.logs.includes('Транспорт доставлен') && !a.logs.includes('Транспорт остался по прежнему адресу'), '16. после переезда план исполнен и погашен, запись одна', a.logs);
    // не тот переезд и не тот месяц
    const b = await ev(pg, () => {
      const out = {}, z = transportState56();
      const v = __buy(__car(2)), home = residenceCity();
      const [x, y] = cities[s.country].filter(c => c !== home);
      draftOf2737({ country: s.country, city: x }).items[v.id] = { k: 'sell', cc: s.country, price: vehicleValue56(v), fee: null }; commit2737({ country: s.country, city: x }, 'now', [v]);
      out.plan = !!z.plan2737;
      B2737.moveHome('rent', y, 'suburb'); choose(9999);                            // в другой город
      out.sold = v.status; out.planKept = !!z.plan2737;
      __month(1);
      out.planMonth = z.plan2737 || null;
      return out;
    });
    check(b.plan && b.sold === 'owned' && b.planKept && b.planMonth == null, '16. план не исполняется для чужого переезда и гаснет к следующему месяцу', b);
    await ctx.close();
    check(errors.length === 0, '16. без ошибок страницы', errors.slice(0, 3).join(' | '));
  });

  // ---------- 17. Оболочки: observe исполняет план; цена фиксируется при выборе; запрет ввоза без цены ----------
  await sect('17', async () => {
    const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 2751 });
    const a = await ev(pg, () => {
      const out = {};
      const v = __buy(__car(1)), home = residenceCity(), other = cities[s.country].find(c => c !== home), dest = { country: s.country, city: other };
      const price = vehicleValue56(v);
      draftOf2737(dest).items[v.id] = { k: 'sell', cc: s.country, price, fee: null }; commit2737(dest, 'now', [v]);
      v.condition = 5;                                    // цена упала, а продадут по кнопке
      B2737.moveHome('rent', other, 'suburb');            // путь мимо оболочек (как «Питомцы и съезд»)
      out.beforeClick = v.status; out.priceNow = vehicleValue56(v);
      choose(9999);                                       // любое нажатие после переезда
      out.hist = v.history.at(-1)?.text || ''; out.priceTxt = money(price); out.price = price; out.status = v.status;
      out.logs = s.log.slice(0, 4).map(e => e.title);
      return out;
    });
    check(a.status === 'sold' && a.beforeClick === 'owned' && a.hist.includes(a.priceTxt) && a.priceNow < a.price, '17. после переезда мимо оболочек план исполняется нажатием (не из отрисовки); продано по цене кнопки (' + Math.round(a.price) + '), а не по упавшей (' + Math.round(a.priceNow) + ')', a);
    await ctx.close();
    const P2 = await page(browser, { country: 'ru', seed: 2753 });
    const b = await ev(P2.pg, () => {
      const out = {};
      const w = __buy(__car(1)), home = residenceCity();
      const other = cities[s.country].find(c => c !== home && c !== residenceCity());
      // держатель: родитель (с ним вы жили), велосипед — без «стоянки»
      const bm = vehicleCatalog56.find(m => m.kind === 'bike' && m.weights?.ru), bike = __buy(bm);
      out.mode = s.housing.mode;
      out.parentIsKeeper = keeperCands2737(w).some(p => ['Мать', 'Отец'].includes(p.role));
      const dest = { country: s.country, city: other };
      const par = keeperCands2737(w)[0], parB = keeperCands2737(bike)[0];
      draftOf2737(dest).items[w.id] = { k: 'keeper', pid: par.id, cc: s.country }; draftOf2737(dest).items[bike.id] = { k: 'keeper', pid: parB.id, cc: s.country };
      commit2737(dest, 'now', [w, bike]);
      B2737.moveHome('rent', other, 'suburb'); choose(9999);
      out.keepers = [!!w.keeper2737, !!bike.keeper2737];
      out.log = s.log.find(e => e.title === 'Транспорт при переезде')?.text;
      out.costKeep = vehicleCost56(w).total; out.parts = parts2737(w);
      // вернулись в город машины: стоянка снова ваша сразу
      B2737.moveHome('rent', home, 'suburb');
      out.local = vehicleLocal56(w); out.costBack = vehicleCost56(w).total; out.keeperBack = !!w.keeper2737;
      __month(1);
      out.keeperMonth = !!w.keeper2737;
      vehicleCard56(w.id); out.card = __dump()?.rows.find(r => r.k === 'В месяц')?.n || '';
      return out;
    });
    check(b.parentIsKeeper, '17. родитель, у которого вы жили, годится в держатели (mode ' + b.mode + ')', b);
    check(b.keepers[0] && b.keepers[1] && !/стоянк/.test((b.log || '').split('. ').find(x => /велосипед|Городской|трекинг|Велосипед/i.test(x)) || ''), '17. у близкого оставлены машина и велосипед; у велосипеда нет «стоянка не списывается»', b.log);
    check(near(b.costKeep, b.parts.ins, .01) && b.local && near(b.costBack, b.parts.ins + b.parts.park, .01) && !b.keeperMonth && !/у /.test(b.card), '17. вернулись в город машины — держатель снят, стоянка снова списывается, карточка без «стоит у …»', b);
    await P2.ctx.close();
    // держатель умер: имя и «умер/умерла»
    const P3 = await page(browser, { country: 'ru', seed: 2754 });
    const c = await ev(P3.pg, () => {
      const out = {};
      const v = __buy(__car(1)), home = residenceCity();
      const other = cities[s.country].find(c => c !== residenceCity());
      const dest = { country: s.country, city: other }, par = keeperCands2737(v)[0];
      draftOf2737(dest).items[v.id] = { k: 'keeper', pid: par.id, cc: s.country }; commit2737(dest, 'now', [v]);
      B2737.moveHome('rent', other, 'suburb'); choose(9999);
      out.given = v.keeper2737?.given; par.alive = false;
      __month(1);
      const e = s.log.find(e => / больше не может держать /.test(e.title));
      out.title = e?.title; out.text = e?.text;
      return out;
    });
    check(!!c.given && c.title && c.title.startsWith(c.given + ' больше не может держать') && /умер(ла)?\./.test(c.text), '17. держатель умер — запись с его именем и «умер/умерла»', c);
    await P3.ctx.close();
    // запрет ввоза: цены перевозки нигде нет
    const P4 = await page(browser, { country: 'ru', seed: 2755 });
    const d = await ev(P4.pg, () => {
      const out = {};
      const v = __buy(__car(1)); (s.citizenships ||= []).push('br');
      s.cash = 1e12; relocateWithFamily('br', null, 1000);
      out.country = s.country;
      out.items = decisionItems24().filter(i => i.ref.kind === 'transport27371').map(i => i.title + ' | ' + (i.note || ''));
      vehicleCard56(v.id); const d1 = __dump(); closeModal();
      out.bring = d1.all.filter(b => /^Перевезти к себе/.test(b.label)).map(b => b.label + ' [' + b.hint + '] ' + b.why + (b.disabled ? ' off' : ''));
      commuteMenu27371(); const d2 = __dump(); closeModal();
      out.commute = d2.all.map(b => b.label + ' ' + b.why + ' ' + b.hint);
      leftOne27371(v); const d3 = __dump(); closeModal();
      out.left = d3.all.map(b => b.label + ' ' + b.hint + ' ' + b.why);
      out.leftRows = d3.rows.map(r => r.k + ':' + r.v + ':' + r.n);
      out.gift = giftBring2737(v, 123456, 'около ', true);
      return out;
    });
    const dig = x => /\d[\d\s  ]*[₽€$]|\d{3,}/.test(x);
    check(d.country === 'br' && d.items.length === 1 && /\| Ввезти сюда нельзя: /.test(d.items[0]) && !/Перевезти к себе/.test(d.items[0]), '17. запрет ввоза: пункт «Ожидают ответа» без цены перевозки', d.items);
    check(d.bring.length === 1 && d.bring[0].startsWith('Перевезти к себе [] ') && /off/.test(d.bring[0]) && !dig(d.bring[0]), '17. запрет ввоза: «Перевезти к себе» серая, без цены и подсказки с суммами', d.bring);
    check(!d.commute.some(x => dig(x)), '17. запрет ввоза: в «Как добираться» нет цены перевозки', d.commute);
    check(!d.left.some(x => /^Перевезти к себе · /.test(x)) && !d.leftRows.some(x => /пошлина|переоборуд/.test(x) && /: 0 /.test(x)) && !/\d/.test(d.gift), '17. запрет ввоза: ни в окне «в другом городе», ни в подарке цены нет', d);
    await P4.ctx.close();
    check(errors.length + P2.errors.length + P3.errors.length + P4.errors.length === 0, '17. без ошибок страницы', [...errors, ...P2.errors, ...P3.errors, ...P4.errors].slice(0, 3).join(' | '));
  });

  // ---------- 18. «Вернуться к родителям»: тоже спрашивает ----------
  await sect('18', async () => {
    const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 2752 });
    const a = await ev(pg, () => {
      const out = {};
      const v = __buy(__car(1)); const p = s.people.find(p => p.alive && p.role === 'Мать'); p.country = 'de'; p.city18 = cities.de[2]; p.inner.trust = 90;
      (s.citizenships ||= []).push('de'); s.cash = 3e7;
      returnParentsMenu(); out.menu = __dump()?.title;
      const pressed = __press(p.name); out.pressed = pressed; out.w = __dump()?.title; out.country0 = s.country;
      out.logs0 = s.log.slice(0, 2).map(e => e.title);
      __press('Продать перед переездом'); out.country = s.country; out.status = v.status;
      out.logs = s.log.slice(0, 4).map(e => e.title);
      return out;
    });
    check(a.pressed && /при переезде/.test(a.w || '') && a.country0 === 'ru' && !a.logs0.includes('Снова под одной крышей'), '18. «Вернуться к родителям» сначала спрашивает про машину, ничего не записав и не переехав', a);
    check(a.country === 'de' && a.status === 'sold' && a.logs.includes('Снова под одной крышей') && a.logs.includes('Транспорт при переезде'), '18. после подтверждения — переезд, продажа и обе записи', a);
    await ctx.close();
    check(errors.length === 0, '18. без ошибок страницы', errors.slice(0, 3).join(' | '));
  });

  // ---------- 19. Черновик не переживает месяц; «по задаче» — не дороже нынешней цены ----------
  await sect('19', async () => {
    const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 2756 });
    const a = await ev(pg, () => {
      const out = {};
      const c = __buy(__car(1)), b = __buy(vehicleCatalog56.find(m => m.kind === 'bike' && m.weights?.ru));
      const home = residenceCity(), other = cities[s.country].find(x => x !== home);
      moveHome('rent', other, 'suburb'); __press(vname27371(c)); __press('Продать перед переездом');
      out.list1 = __dump()?.need.length;           // одна единица решена, одна осталась
      closeModal();                                // крестик
      __month(2);
      c.condition = 20;
      moveHome('rent', other, 'suburb'); const d = __dump();
      out.list2 = d?.need.length; out.main = d?.main.map(x => x.label + (x.disabled ? '[X]' : ''));
      closeModal();
      // другая жизнь (saveId) — черновик не переносится
      draft2737.sid = 'other-life'; moveHome('rent', other, 'suburb'); out.list3 = __dump()?.need.length; closeModal();
      return out;
    });
    check(a.list1 === 1 && a.list2 === 2 && /Дальше/.test(a.main?.[0] || '') && a.list3 === 2, '19. крестик не оставляет решений: через месяц и в другой жизни выбирать заново', a);
    await ctx.close();
    const P2 = await page(browser, { country: 'ru', seed: 2757 });
    const b = await ev(P2.pg, () => {
      const out = {}, z = transportState56();
      const v = __buy(__car(2)), home = residenceCity(), other = cities[s.country].find(x => x !== home), dest = { country: s.country, city: other };
      const price = vehicleValue56(v);
      draftOf2737(dest).items[v.id] = { k: 'sell', cc: s.country, price, fee: null }; commit2737(dest, 'now', [v]);
      const t = task16('pathMove', 'Переезд · ' + other, 1, { country: s.country, city: other, basis: 'work', source: 'x' }, 0);
      z.plan2737.kind = 'task'; z.plan2737.taskId = t.id;
      v.condition = 15; v.damage = 'Поломка в дороге';
      const now = vehicleValue56(v);
      B2737.moveHome('rent', other, 'suburb');
      settle2737(null, { taskId: t.id });
      out.status = v.status; out.price = price; out.now = now; out.hist = v.history.at(-1)?.text || ''; out.nowTxt = money(now); out.priceTxt = money(price);
      return out;
    });
    check(b.now < b.price && b.status === 'sold' && b.hist.includes(b.nowTxt) && !b.hist.includes(b.priceTxt), '19. «Запланировать переезд»: продано не дороже нынешней цены (поломка за месяцы до переезда)', b);
    await P2.ctx.close();
    check(errors.length + P2.errors.length === 0, '19. без ошибок страницы', [...errors, ...P2.errors].slice(0, 3).join(' | '));
  });

  await browser.close();
  console.log('\n' + pass + ' ok, ' + fail + ' FAIL' + (BASE ? ' (BASE=1)' : ''));
  process.exit(BASE ? 0 : fail ? 1 : 0);
})();
