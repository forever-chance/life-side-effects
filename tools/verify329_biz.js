// Проверки сборки 329 «Своё дело: ассортимент, ценники, акции» (biz329-data.js, biz329.js; строки в
// director277-data.js). Игра раздаётся с диска, сервер не нужен:  node tools/verify329_biz.js
//   BASE=1 — index.html без biz329*.js (проверки 329 падают: видно, что они ловят старое поведение);
//   INF=off — без индекса цен 294.
// Что проверяется:
// • данные: 24 профиля bzKinds272 — в biz329Kinds, у вида с ассортиментом 2–3 позиции по умолчанию; поводы — 25 стран,
//   ключи поводов есть; порядок подключения, офлайн-список, кэш, строки director277-data.js;
// • дело, где ничего не выбирали, считается как раньше (кроме гостиницы и кемпинга), месяц тратит столько же случайных
//   чисел, сколько прежний;
// • прогноз = факт: ценник, ассортимент, акция (со спадом после неё) — число на кнопке совпадает с тем, что дал месяц
//   (случайные числа месяца закреплены);
// • ценник: деньги на кнопке, «Ниже рынка / Выше рынка» нет; конкурент 266 «Снизить цены» возвращает прежнюю таблицу;
// • повод: пункт «Ожидают ответа» за 1–2 месяца, подготовка — со счёта дела сразу, расход — h.once329 следующего месяца,
//   статус 272 его не крутит; спрос в месяц повода выше; управляющий решает сам;
// • кухня: варианты из каталога блюд «Встреч», меню с ценами, выбор меняет спрос и чек;
// • гостиница и кемпинг: выработка ×1,2, мощность ×1,35;
// • шанс событий 254: первый вариант не всегда лучший; шанс зависит от людей, денег, свежести; на кнопке «шанс N%»;
// • отрисовка и окна ничего не пишут, прогнозы и окна не тратят случайных чисел; 24 месяца без NaN.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ORD = require('./order_check');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' };
const INDEX = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const ALL = require('./lib/countries').ALL.slice() /* 357: реестр — готовые страны */;
let pass = 0, fail = 0;
const check = (label, ok, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); };
const ev = async (pg, fn, arg) => { try { return await pg.evaluate(fn, arg); } catch (e) { console.log('     (страница: ' + String(e.message).split('\n')[0].slice(0, 300) + ')'); return { error: String(e.message) }; } };

async function open(browser) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(() => document.addEventListener('DOMContentLoaded', () => { const st = document.createElement('style'); st.textContent = '*{text-transform:none!important}'; document.head.appendChild(st); })); /* 541: проверки читают подписи без прописных «Масла» (393.11) */
  await det.install(ctx, { seed: 329 });
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    const body = rel === 'offline-game.js' ? '' : rel === 'index.html' && BASE ? INDEX.replace(/<script src="biz329(-data)?\.js[^"]*"><\/script>/g, '') : fs.readFileSync(f);
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage();
  const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  pg.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push('console: ' + m.text()); });
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&(document.querySelector('#country')||(typeof s!=='undefined'&&s&&s.clock))");
  return { pg, ctx, errors };
}
async function life(pg, country) {
  await pg.evaluate(c => {
    if (!document.querySelector('#country')) intro();
    for (const [k, v] of [['startAge', '18'], ['country', c]]) { const e = document.getElementById(k); e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); }
  }, country);
  await det.beforeBirth(pg, { seed: 329 });
  await pg.click('text=Родиться');
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock&&!document.querySelector('#country')");
  await det.afterBirth(pg);
  await pg.evaluate(() => {
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false; s.illness = null; s.skill = 60; s.age = 30; s.mood = 70;
    if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0;
    window.T = {
      // type/spec: 'shop','flowers' или 'food253', null — первый вариант каталога в этой стране
      open: (type = 'services', spec = null, staff = 0) => {
        s.cash = Math.max(s.cash, 1e7);
        const sp = spec || Object.keys(enterpriseSpecialties153[type] || {}).find(k => k !== 'school196' && (typeof enterpriseAvailable253 !== 'function' || enterpriseAvailable253(k))) || null;
        if (!startEnterprise152(type, 'Проверка', sp, ownedEnterprises168().length > 0)) return null;
        const b = s.enterprise152; b.mode263 = 'self'; b.staff155 = []; b.fit263 = 1; b.cash = 1e6;
        for (let k = 0; k < staff; k++) { const p = { id: 'w329-' + b.id + '-' + k, name: 'Сотрудник', role: 'Знакомый', alive: true, age: 30, gender: 'f', country: b.country, city18: b.city, privateCash: 0, bond: 40, memories: [], trait: ['', ''], inner: { trust: 50, affection: 50, strain: 0, desire: 0 } }; s.people.push(p); b.staff155.push(p.id); }
        s.pending = s.pending.filter(q => !['bzHire272', 'businessMode263', 'bzModel272'].includes(q.type));
        return b;
      },
      // как в игре: тик растёт, месяц дела считается с прежним месяцем, потом месяц сдвигается
      monthG: (b, n = 1) => { for (let i = 0; i < n; i++) { s.clock.ticks++; if (s.director277) s.director277.y = null; enterpriseLocationMonth168(b); s.pending = []; s.clock.month = (s.clock.month + 1) % 12; if (s.clock.month === 0) s.year++; } },
      fixRandom: () => { const r = Math.random; Math.random = () => .5; return () => { Math.random = r; }; },
      snap: b => JSON.parse(JSON.stringify({ b, ticks: s.clock.ticks, month: s.clock.month, year: s.year })),
      restore: (b, z) => { for (const k of Object.keys(b)) delete b[k]; Object.assign(b, JSON.parse(JSON.stringify(z.b))); s.clock.ticks = z.ticks; s.clock.month = z.month; s.year = z.year; },
      gross: b => { const h = b.history.at(-1); return (h.sales - (h.branchSales || 0)) - (h.production || 0); },
      buttons: () => [...document.querySelectorAll('#modal button')].map(x => x.innerText.trim().replace(/\s+/g, ' ')),
      text: () => document.querySelector('#modal')?.innerText || '',
      close: () => { if ($('#modal').open) closeModal(); },
      countRandom: fn => { const r = Math.random; let n = 0; Math.random = () => { n++; return r(); }; try { fn(); } finally { Math.random = r; } return n; }
    };
  });
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без biz329*.js' : 'код: biz329*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  const errorsAll = [];
  // ---------- 0. порядок, офлайн, данные ----------
  {
    const order = ORD.scripts(INDEX);
    const d = order.indexOf('biz329-data.js'), f = order.indexOf('biz329.js'), k = order.indexOf('forks306.js'), c = order.indexOf('stage328.js'), q = order.indexOf('fixes27590-q.js');
    check('biz329-data.js, biz329.js — после stage328.js, перед fixes27590-q.js и forks306.js', d > c && c > 0 && f === d + 1 && q > f && k > f && ORD.tail(order, f, k), [d, f, c, q, k, ORD.bad(order, f, k)]);
    const raw = fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'), off = JSON.parse(raw);
    check('офлайн: оба файла в offline-assets.json (одна строка, по алфавиту)', off.includes('biz329.js') && off.includes('biz329-data.js') && !raw.includes('\n') && JSON.stringify(off) === JSON.stringify([...off].sort()));
    /* 330: кэш и версия — не ниже 317.72 (следующие сборки поднимают их дальше) */
    const ver329 = src => { const m = String(src || '').match(/(\d+)\.(\d+)/); return m ? +m[1] * 1000 + +m[2] : 0; };
    check('кэш офлайн-версии — не ниже life-offline-317.72, director277-data.js ?v= не ниже 317.72', ver329((fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8').match(/life-offline-[\d.]+/) || [''])[0]) >= 317072 && ver329((INDEX.match(/director277-data\.js\?v=[\d.]+/) || [''])[0].split('=')[1]) >= 317072);
    const dir = fs.readFileSync(path.join(ROOT, 'director277-data.js'), 'utf8');
    check('director277-data.js: записи 329 — ответ, пункт occ329 — обычный', /Подготовка к поводу\|Новая кухня\) · \//.test(dir) && /noticeClass277\.occ329='ordinary'/.test(dir));
    const audit = fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8');
    check('text_audit: biz329-data.js в LIVE_DATA', /LIVE_DATA = \{[^}]*'biz329-data\.js'/.test(audit));
  }
  const { pg, ctx, errors } = await open(browser);
  await life(pg, 'us');
  const D = await ev(pg, all => {
    if (typeof biz329Kinds === 'undefined') return { none: true };
    const kinds = Object.keys(bzKinds272), miss = kinds.filter(k => !biz329Kinds[k]);
    const bad = Object.entries(biz329Kinds).filter(([k, x]) => x.lbl && !(x.items.filter(i => i[6]).length >= 2 && x.items.filter(i => i[6]).length <= 3 && x.items.length >= 4)).map(x => x[0]);
    const nan = Object.entries(biz329Kinds).filter(([k, x]) => !(x.e > 0) || x.items.some(i => !(i[2] > 0 && i[3] > 0 && i[4] > 0 && i[5] > 0))).map(x => x[0]);
    const cc = all.filter(c => !biz329Dates[c]), occ = Object.values(biz329Dates).flatMap(o => Object.keys(o)).filter(k => !biz329Occ[k]);
    const eid = [2024, 2025, 2030, 2040].map(y => eid329Month(y));
    return { miss, bad, nan, cc, occ, eid, n: kinds.length };
  }, ALL);
  check('24 профиля bzKinds272 — все в biz329Kinds', !D.none && D.n >= 24 && !D.miss.length, D);
  check('ассортимент: 4–5 позиций, 2–3 по умолчанию; числа положительные', !D.none && !D.bad.length && !D.nan.length, D);
  check('поводы: 25 стран, ключи поводов есть в biz329Occ', !D.none && !D.cc.length && !D.occ.length, D);
  check('Ураза-байрам сдвигается на 11 дней в год: апрель 2024, март 2025, февраль 2030, октябрь 2040', !D.none && D.eid.join() === '3,2,1,9', D.eid);

  // ---------- 1. без выбора — как раньше; случайные числа месяца те же ----------
  const A = await ev(pg, () => {
    if (typeof B329 === 'undefined') return { none: true };
    s.enterprise152 = null; s.otherEnterprises168 = [];
    const b = T.open('services', 'repair', 1); T.monthG(b, 13);
    const z = T.snap(b), un = T.fixRandom();
    let n1, n2, h1, h2;
    try {
      n1 = T.countRandom(() => { s.clock.ticks++; calc329 = { T: s.clock.ticks, M: s.clock.month }; try { B329.month(b); } finally { calc329 = null; } });
      h1 = { ...b.history.at(-1) }; T.restore(b, z);
      n2 = T.countRandom(() => { s.clock.ticks++; (typeof B330 !== 'undefined' ? B330.month : enterpriseLocationMonth168)(b); }); /* 330: месяц 329 без постоянных клиентов 330 */
      h2 = { ...b.history.at(-1) };
    } finally { un(); T.restore(b, z); }
    const m = mult329(b, s.clock.ticks + 1, s.clock.month);
    return { n1, n2, s1: h1.sales, s2: h2.sales, c1: h1.costs, c2: h2.costs, unit: unit329(m), p329: !!h2.p329 };
  });
  check('мастерская без выбора: множители 329 — единицы', !A.none && A.unit, A);
  check('мастерская без выбора: выручка и расходы месяца те же, что без 329', !A.none && A.s1 === A.s2 && A.c1 === A.c2, A);
  check('месяц дела тратит столько же случайных чисел, сколько прежний', !A.none && A.n1 === A.n2 && A.n1 > 0, A);
  check('история месяца помнит множители 329 (h.p329) для прогноза', !A.none && A.p329, A);

  // ---------- 2. прогноз = факт ----------
  const F = await ev(pg, () => {
    if (typeof fc329 !== 'function') return { none: true };
    const out = {};
    const run = (label, setup, overFn, months = 1, kind = ['shop', 'flowers', 1]) => {
      s.enterprise152 = null; s.otherEnterprises168 = [];
      // удары 312 (h2752 по тику) в прогнозе не видны — на время проверки их нет
      const un = T.fixRandom(), rate = typeof biz312Cfg !== 'undefined' ? biz312Cfg.rate : null;
      if (rate != null) biz312Cfg.rate = 0;
      try {
        const b = T.open(...kind); b.cash = 1e6; T.monthG(b, 14);
        const z = T.snap(b);
        let g0 = 0; for (let i = 0; i < months; i++) { T.monthG(b, 1); g0 += T.gross(b); }
        T.restore(b, z);
        const fc = fc329(b, overFn(b));
        setup(b);
        let g1 = 0; for (let i = 0; i < months; i++) { T.monthG(b, 1); g1 += T.gross(b); }
        out[label] = { fc: fc && Math.round(fc.dp), real: Math.round(g1 - g0), g0: Math.round(g0) };
      } finally { un(); if (rate != null) biz312Cfg.rate = rate; }
    };
    run('цена +10%', b => setLevel329(b, 1.1), () => ({ pl: 1.1 }));
    run('цена −15%', b => setLevel329(b, .85), () => ({ pl: .85 }));
    run('ассортимент: розы, на заказ, горшки', b => { own329(b).as = ['roses', 'custom', 'pots']; }, () => ({ as: ['roses', 'custom', 'pots'] }));
    run('акция 20% (со спадом)', b => { own329(b).promo = { d: .2, t0: s.clock.ticks + 1, t1: s.clock.ticks + 1 }; }, () => ({ promo: { d: .2 } }), 2);
    run('кафе: экспериментальная кухня', b => { own329(b).kit = { c: Object.keys(data277m().cuisines).find(k => cuisClass329(b, k) === 'home') || 'us', st: 'exp', chef: false }; }, b => ({ kit: { c: Object.keys(data277m().cuisines).find(k => cuisClass329(b, k) === 'home') || 'us', st: 'exp', chef: false } }), 1, ['food253', null, 1]);
    return out;
  });
  for (const [k, x] of Object.entries(F.none ? { '—': {} } : F)) {
    const ok = !F.none && Number.isFinite(x.fc) && Math.abs(x.fc - x.real) <= Math.max(3, .06 * Math.abs(x.g0));
    check('прогноз = факт: ' + k + ' (прогноз ' + x.fc + ', вышло ' + x.real + ')', ok, x);
  }

  // ---------- 3. ценники, конкурент, окна ----------
  const P = await ev(pg, () => {
    if (typeof priceMenu329 !== 'function') return { none: true };
    s.enterprise152 = null; s.otherEnterprises168 = [];
    const b = T.open('shop', 'flowers', 1); T.monthG(b, 3);
    enterpriseMenu152(); const card = T.buttons(); T.close();
    enterpriseDevelopmentMenu156(b); const dev = T.buttons(), devText = T.text(); T.close();
    priceMenu329(b.id); const price = T.buttons(), priceText = T.text(); T.close();
    shopMenu329(b.id); const hub = T.buttons(), hubText = T.text(); T.close();
    assortMenu329(b.id); const as = T.buttons(); T.close();
    promoMenu329(b.id); const promo = T.buttons(); T.close();
    saveLevel329(b.id, 1.1);
    const lv1 = level329(b), key1 = b.prices156;
    b.prices156 = 'low'; // конкурент 266 «Снизить цены»
    const lv2 = level329(b), pr2 = pricing329(b, level329(b));
    return { card, dev, devText, price, priceText, hub, hubText, as, promo, lv1, key1, lv2, pr2 };
  });
  check('карточка дела: «Ассортимент и акции»', !P.none && P.card.some(x => /^Ассортимент и акции/.test(x)), P.card);
  check('«Цены, реклама и оборудование»: «Ценники» с ценой в деньгах, без «Ниже рынка / Выше рынка»', !P.none && P.dev.some(x => /^Ценники .*\d/.test(x)) && !P.dev.some(x => /Ниже рынка|Выше рынка|Средние цены/.test(x)) && /Ценник: букет — /.test(P.devText), [P.dev, P.devText?.slice(0, 200)]);
  check('ценники: 8 уровней «Ценник · сумма», у других — прогноз «к прибыли»', !P.none && P.price.filter(x => /^Ценник · .*\d/.test(x)).length === 8 && P.price.some(x => /к прибыли|почти та же/.test(x)), P.price);
  check('хаб: ассортимент, ценники, акция; строки без undefined/NaN', !P.none && ['Что закупать', 'Ценники', 'Акция'].every(l => P.hub.some(x => x.startsWith(l))) && !/undefined|NaN/.test(P.hubText + P.hub.join('|') + P.as.join('|') + P.promo.join('|') + P.priceText), [P.hub, P.hubText?.slice(0, 300)]);
  check('ассортимент цветочной: 5 позиций, «Оставить этот набор»', !P.none && P.as.filter(x => /^(✓ )?(Розы|Сезонные цветы|Комнатные растения|Букеты на заказ|Сухоцветы)/.test(x)).length === 5 && P.as.some(x => /^Оставить этот набор/.test(x)), P.as);
  check('акция: три скидки с прогнозом', !P.none && P.promo.filter(x => /^Скидка \d+% на месяц/.test(x)).length === 3, P.promo);
  check('ценник 1,1 → b.prices156 «high», свой уровень действует', !P.none && P.lv1 === 1.1 && P.key1 === 'high', P);
  check('конкурент сменил b.prices156 на «low» — прежняя таблица (0,9 цены, 1,18 спроса)', !P.none && P.lv2 === null && P.pr2.price === .9 && P.pr2.demand === 1.18, P);

  // ---------- 4. поводы ----------
  const O = await ev(pg, () => {
    if (typeof occItems329 !== 'function') return { none: true };
    s.enterprise152 = null; s.otherEnterprises168 = []; s.pending = [];
    const b = T.open('shop', 'flowers', 2); T.monthG(b, 13);
    // подвести календарь: отображается март (2), День матери в США — май (4): через 2 месяца
    s.clock.month = 2;
    const items = decisionItems24().filter(i => i.ref.kind === 'occ329');
    const it = items.find(i => /День матери/.test(i.title));
    const r = it && occRef329(it.ref.id);
    const cash0 = b.cash, cost = r && occCost329(b, r.k, biz329Occ[r.k].rel.florist, r.t);
    openDecision24('occ329', it?.ref.id); const btn = T.buttons(), txt = T.text(); T.close();
    const ok = r && decideOcc329(b.id, r.k, r.t, true);
    const paid = cash0 - b.cash, after = decisionItems24().filter(i => i.ref.kind === 'occ329' && /День матери/.test(i.title)).length;
    const un = T.fixRandom();
    let h1, hOcc, health;
    try {
      T.monthG(b, 1); h1 = { ...b.history.at(-1) };
      health = bzH272(b);
      const m4 = mult329(b, r.t, 4);
      T.monthG(b, 1); hOcc = { ...b.history.at(-1), m: m4 };
    } finally { un(); }
    // управляющий: сам решает о поводе месяца
    s.enterprise152 = null; s.otherEnterprises168 = [];
    const b2 = T.open('shop', 'flowers', 2); T.monthG(b2, 13); b2.mode263 = 'manager'; b2.cash = 1e6;
    s.clock.month = 4; T.monthG(b2, 1);
    const mgr = Object.values(b2.biz329?.occ || {}), line = managerLine277c(b2);
    const mgrItems = decisionItems24().filter(i => i.ref.kind === 'occ329' && i.q.business === b2.id).length;
    return { n: items.length, title: it?.title, note: it?.note, btn, txt, ok, paid, cost, after, once: h1.once329, costs1: h1.costs, demandOcc: hOcc.m, mgr, line, mgrItems, health: health?.level };
  });
  check('за два месяца до Дня матери у цветочной — пункт «День матери · Проверка»', !O.none && /^День матери · /.test(O.title || '') && /В мае/.test(O.note || ''), O);
  check('окно повода: «Подготовиться · сумма» с прогнозом, «Не готовиться»', !O.none && O.btn.some(x => /^Подготовиться · .*\d/.test(x) && /к прибыли|почти та же/.test(x)) && O.btn.some(x => /^Не готовиться/.test(x)), O.btn);
  check('подготовка — со счёта дела сразу, пункт уходит', !O.none && O.ok && O.paid === O.cost && O.cost > 0 && O.after === 0, O);
  check('расход подготовки — в истории следующего месяца (h.once329)', !O.none && O.once === O.cost, O);
  check('в месяц повода спрос выше на rel цветочной (×1,6), мощность выше', !O.none && Math.abs(O.demandOcc.d - 1.6) < 1e-6 && O.demandOcc.c > 1, O.demandOcc);
  check('управляющий решает о поводе сам, строка в карточке; пункта нет', !O.none && O.mgr.length === 1 && O.mgr[0].by === 'manager' && O.mgrItems === 0 && (O.mgr[0].y ? /управляющий подготовился/.test(O.line) : true), O);

  // ---------- 5. кухня, гостиница ----------
  const K = await ev(pg, () => {
    if (typeof kitchenMenu329 !== 'function') return { none: true };
    s.enterprise152 = null; s.otherEnterprises168 = [];
    const b = T.open('food253', null, 1); T.monthG(b, 2);
    const opts = cuisOptions329(b), cls = opts.map(k => cuisClass329(b, k));
    kitchenMenu329(b.id); const btn = T.buttons(), txt = T.text(); T.close();
    const m0 = kitMult329(b);
    saveKit329(b.id, { c: opts.find((k, i) => cls[i] === 'rare') || opts.at(-1), st: 'exp', chef: false });
    const m1 = kitMult329(b);
    enterpriseMenu152(); const card = T.buttons(); T.close();
    s.enterprise152 = null; s.otherEnterprises168 = [];
    const h = T.open('lodging253', null, 0);
    const u0 = (() => { const k = biz329Cfg.unit; biz329Cfg.unit = {}; const v = businessUnit263(h); biz329Cfg.unit = k; return v; })(), u1 = businessUnit263(h);
    const m = mult329(h, s.clock.ticks + 1, s.clock.month);
    return { opts, cls, btn, txt, m0, m1, card, u: u1 / u0, c: m.c };
  });
  check('кухня: своя кухня страны первой, есть популярные и редкие', !K.none && K.cls[0] === 'home' && K.cls.includes('pop') && K.opts.length >= 4, K);
  check('окно кухни: меню с ценами, подача, «Встать к плите», «Оставить эту кухню»', !K.none && /Покупателей/.test(K.txt) && K.btn.some(x => /Экспериментальная подача/.test(x)) && K.btn.some(x => /Встать к плите/.test(x)) && K.btn.some(x => /^Оставить эту кухню/.test(x)) && !/undefined|NaN/.test(K.txt), [K.btn, K.txt?.slice(0, 300)]);
  check('кухня: без выбора — как раньше; редкая экспериментальная — чек выше', !K.none && K.m0.d === 1 && K.m0.p === 1 && K.m1.p > 1.1, K);
  check('кафе: кнопка «Кухня, меню и акции»', !K.none && K.card.some(x => /^Кухня, меню и акции/.test(x)), K.card);
  check('гостиница: выработка ×1,2, мощность ×1,35', !K.none && Math.abs(K.u - 1.2) < 1e-6 && Math.abs(K.c - 1.35) < 1e-6, K);
  // 329.1: кафе и ферма — мощность ×1,2 (выработка прежняя); остальные виды — без множителей.
  const K1 = await ev(pg, () => {
    if (typeof biz329Cfg === 'undefined') return { none: true };
    const keys = Object.keys(bzKinds272).filter(k => !['mode', 'competitor'].includes(k));
    const other = keys.filter(k => !['lodging', 'food', 'farm'].includes(k) && ((biz329Cfg.cap[k] || 1) !== 1 || (biz329Cfg.unit[k] || 1) !== 1));
    s.enterprise152 = null; s.otherEnterprises168 = [];
    const out = {};
    for (const t of ['food253', 'farm253']) {
      const b = T.open(t, null, 0); if (!b) { out[t] = null; continue; }
      const u0 = (() => { const k = biz329Cfg.unit; biz329Cfg.unit = {}; const v = businessUnit263(b); biz329Cfg.unit = k; return v; })();
      out[t] = { kind: kind329(b), c: mult329(b, s.clock.ticks + 1, s.clock.month).c, u: businessUnit263(b) / u0 };
      s.enterprise152 = null; s.otherEnterprises168 = [];
    }
    return { other, out };
  });
  check('329.1: кафе и ферма — мощность ×1,2, выработка ×1', !K1.none && ['food253', 'farm253'].every(t => K1.out[t] && Math.abs(K1.out[t].c - 1.2) < 1e-6 && Math.abs(K1.out[t].u - 1) < 1e-6) && K1.out.food253.kind === 'food' && K1.out.farm253.kind === 'farm', K1);
  check('329.1: у остальных видов множителей 329 нет', !K1.none && K1.other.length === 0, K1.other);

  // ---------- 6. шанс событий 254 ----------
  const C = await ev(pg, () => {
    if (typeof chance329 !== 'function') return { none: true };
    s.enterprise152 = null; s.otherEnterprises168 = [];
    const b = T.open('services', 'repair', 0); T.monthG(b, 6);
    let events = 0, notFirst = 0, firstOnly = 0;
    const qOf = e => ({ id: 'x', event: e.id, unit: 100, salesBacking: 10, costBacking: 10, status: 'offered', expires: s.clock.ticks + 2, business: b.id, specialty: b.specialty, country: b.country, city: b.city, entity: {} });
    for (const e of businessEvents254) {
      const q = qOf(e), ps = e.choices.map((c, i) => { const p = businessPlan254(b, q, i); return p && rolled329.has(p.op) ? p.p : null; }).filter(x => x != null);
      if (ps.length < 2) continue; events++;
      const mx = Math.max(...ps); if (ps[0] < mx) notFirst++;
    }
    const shiftEv = businessIndex254.E0406;
    const p0 = businessPlan254(b, qOf(shiftEv), 0).p;
    for (let k = 0; k < 2; k++) { const p = { id: 'c329-' + k, name: 'Сотрудник', role: 'Знакомый', alive: true, age: 30, gender: 'f', country: b.country, city18: b.city, privateCash: 0, bond: 40, memories: [], trait: ['', ''], inner: { trust: 50, affection: 50, strain: 0, desire: 0 } }; s.people.push(p); b.staff155.push(p.id); }
    const p2 = businessPlan254(b, qOf(shiftEv), 0).p;
    const adEv = businessIndex254.E0398, adI = 1; // «Рекламировать»
    b.fresh263 = 1; const fa = businessPlan254(b, qOf(adEv), adI).p; b.fresh263 = .7; const fb = businessPlan254(b, qOf(adEv), adI).p; b.fresh263 = 1;
    // кнопка: «шанс N%»
    b.cases254 ??= { serial: 0, lastMonth: -1, cooldowns: {}, cases: [], ledger: [], modifiers: [], receivables: [], allocations: {} };
    let btn = [];
    const q = businessOffer254(b, 'E0398');
    if (q) { businessOpen254(q.id); btn = T.buttons(); T.close(); }
    return { events, notFirst, p0, p2, fa, fb, btn, q: !!q };
  });
  check('шанс: у части событий лучший шанс не у первого варианта', !C.none && C.events > 100 && C.notFirst >= C.events * .15, C);
  check('шанс доп. смены растёт с людьми в деле', !C.none && C.p2 > C.p0 + .1, C);
  check('шанс рекламы ниже, когда место выглядит уставшим', !C.none && C.fb < C.fa, C);
  check('окно события «Конкурент»: «шанс N%» на кнопках', !C.none && C.q && C.btn.filter(x => /шанс \d+%/.test(x)).length >= 2, C);

  // ---------- 8. После проверки (Опус xhigh) ----------
  const V = await ev(pg, () => {
    if (typeof chance329 !== 'function') return { none: true };
    const out = {};
    // 1. Шанс 254: у обычного дела «сам» средний шанс прежний (≈ 0,61), люди и деньги — сверху, нехватка — вниз.
    const qOf = (b, e) => ({ id: 'x', event: e.id, unit: 100, salesBacking: 10, costBacking: 10, status: 'offered', expires: s.clock.ticks + 2, business: b.id, specialty: b.specialty, country: b.country, city: b.city, entity: {} });
    const mean = (b, f) => { let n = 0, a = 0, o = 0; for (const e of businessEvents254) { const q = qOf(b, e); e.choices.forEach((c, i) => { const p = businessPlan254(b, q, i); if (p && rolled329.has(p.op)) { n++; a += p.p; o += c.p; } }); } return { n: a / n, o: o / n }; };
    for (const [nm, staff, cash] of [['solo', 0, 2], ['staff2', 2, 5], ['poor', 0, .3]]) {
      s.enterprise152 = null; s.otherEnterprises168 = [];
      const b = T.open('services', 'repair', staff); T.monthG(b, 14); b.fresh263 = .9; s.skill = 50;
      b.cash = b.history.at(-1).costs * cash; out['ch_' + nm] = mean(b);
    }
    s.skill = 60;
    // 2. Вторая точка — в прогнозе (случайные числа закреплены).
    {
      s.enterprise152 = null; s.otherEnterprises168 = [];
      const un = T.fixRandom(), rate = typeof biz312Cfg !== 'undefined' ? biz312Cfg.rate : null; if (rate != null) biz312Cfg.rate = 0;
      try {
        const b = T.open('services', 'repair', 3); b.cash = 1e6; T.monthG(b, 12);
        selectEnterprise168(b.id); const ok = buyBranch159(b.id, 'standard'); s.pending = []; T.monthG(b, 3);
        const z = T.snap(b); T.monthG(b, 1); const g0 = T.gross(b) + 0; T.restore(b, z);
        const fc = fc329(b, { pl: 1.1 }); setLevel329(b, 1.1); T.monthG(b, 1); const g1 = T.gross(b);
        const h = b.history.at(-1);
        out.branch = { ok, fc: fc && Math.round(fc.dp), real: Math.round(g1 - g0), g0: Math.round(g0), bs: h.branchSales || 0, noBranch: fc?.noBranch };
      } finally { un(); if (rate != null) biz312Cfg.rate = rate; }
    }
    // 3. Управляющий отказался от повода — строки «подготовился» нет. 4. Без истории — «Подготовиться» серая, цены нет.
    {
      s.enterprise152 = null; s.otherEnterprises168 = [];
      const b = T.open('shop', 'flowers', 2); T.monthG(b, 13); b.mode263 = 'manager'; b.cash = 1; s.clock.month = 4; T.monthG(b, 1);
      out.mgr = { dec: Object.values(b.biz329?.occ || {}), line: managerLine277c(b) };
      s.enterprise152 = null; s.otherEnterprises168 = [];
      const c = T.open('shop', 'flowers', 1); s.clock.month = 3;
      const it = occItems329().find(i => i.q.business === c.id && /День матери/.test(i.title)), r = it && occRef329(it.ref.id);
      out.cost0 = r ? occCost329(c, r.k, .6, r.t) : 'нет пункта';
      if (r) { occMenu329(c.id, r.k, r.t); out.noHistBtn = T.buttons(); T.close(); out.noHistDecide = decideOcc329(c.id, r.k, r.t, true); }
    }
    // 5. «Покупателей» в окне набора — тот же спрос, что у месяца.
    {
      s.enterprise152 = null; s.otherEnterprises168 = [];
      const b = T.open('shop', 'flowers', 1); T.monthG(b, 3);
      draft329['as|' + b.id] = ['roses', 'custom'];
      assortMenu329(b.id); out.asText = T.text(); T.close(); delete draft329['as|' + b.id];
      const m = mult329(b, s.clock.ticks + 1, s.clock.month, { as: ['roses', 'custom'] });
      out.asD = dpct329(m.d);
      // 6. Прежние «Выше рынка»: строка прежних цен, ни один ценник не «сейчас».
      b.prices156 = 'high'; delete own329(b).pl;
      priceMenu329(b.id); out.legacy = T.buttons(); out.legacyText = T.text(); T.close();
      // 7. «Повысить цену» (событие 254) при своём ценнике — ступень выше; чужая смена цен стирает ценник.
      setLevel329(b, 1.1);
      const q = { id: 'v329', business: b.id, specialty: b.specialty, country: b.country, city: b.city, event: 'E0398', status: 'scheduled', due: s.clock.ticks, plan: { op: 'price', cost: 0, revenue: 0, success: 'ok', failure: 'ok', p: 1, months: 1 }, choiceIndex: 0, entity: { id: 'v', kind: 'competition' } };
      businessState254(b).cases.push(q);
      businessApply254(b, q, true); out.raised = b.biz329.pl;
      b.prices156 = 'low'; T.monthG(b, 1); out.dropped = b.biz329.pl === undefined && level329(b) === null;
      // 8. Шум: разница меньше 4% выручки месяца — «почти та же».
      out.noise = fcText329(b, { dp: 1, base: { sales: 1e9 } });
      // 10. Вне города дела — ценники и набор серые; спад после акции не у кафе; текст спада.
      const city = b.city; b.city = '—другой—';
      priceMenu329(b.id); out.awayPrice = [...document.querySelectorAll('#modal button')].filter(x => /^Ценник · /.test(x.innerText.trim())).map(x => x.disabled); T.close();
      assortMenu329(b.id); out.awayAs = [...document.querySelectorAll('#modal button')].filter(x => /^Оставить этот набор/.test(x.innerText.trim())).map(x => x.disabled); T.close();
      b.city = city;
      out.goods = biz329Cfg.promo.goods.includes('food') || biz329Cfg.promo.goods.includes('mixed');
      out.hang = biz329T.promoHang;
    }
    return out;
  });
  if (!V.none) for (const k of ['solo', 'staff2', 'poor']) console.log('     шанс 254, ' + k + ': было ' + V['ch_' + k].o.toFixed(3) + ', стало ' + V['ch_' + k].n.toFixed(3));
  check('П1. шанс 254: у обычного дела «сам» средний шанс прежний (±0,02)', !V.none && Math.abs(V.ch_solo.n - V.ch_solo.o) <= .02, V.ch_solo);
  check('П1. шанс 254: люди и деньги — выше, денег в обрез — ниже', !V.none && V.ch_staff2.n > V.ch_solo.n + .02 && V.ch_poor.n < V.ch_solo.n, [V.ch_staff2, V.ch_poor]);
  check('П2. вторая точка — в прогнозе ценника (прогноз ' + V.branch?.fc + ', вышло ' + V.branch?.real + ')', !V.none && V.branch.ok && V.branch.bs > 0 && !V.branch.noBranch && Math.abs(V.branch.fc - V.branch.real) <= Math.max(3, .06 * Math.abs(V.branch.g0)), V.branch);
  check('П3. управляющий отказался от повода — строки «подготовился» нет', !V.none && V.mgr.dec.length === 1 && V.mgr.dec[0].y === 0 && !/подготовился/.test(V.mgr.line), V.mgr);
  check('П4. без истории: цены подготовки нет, «Подготовиться» серая, решение «да» не проходит', !V.none && V.cost0 === null && V.noHistBtn.some(x => /^Подготовиться/.test(x) && /после первого месяца/.test(x)) && V.noHistDecide === false, [V.cost0, V.noHistBtn, V.noHistDecide]);
  check('П5. «Покупателей» в окне набора = спрос месяца (с ценой чека)', !V.none && V.asText.includes('Покупателей') && V.asText.includes(V.asD), [V.asD, V.asText?.slice(0, 400)]);
  check('П6. прежние «Выше рынка»: строкой «прежние цены», ни один ценник не «сейчас»', !V.none && V.legacy.some(x => /прежние цены «выше рынка».*сейчас/.test(x)) && V.legacy.filter(x => /^Ценник · .* сейчас$/.test(x)).length === 1 && /вернуться к ним будет нельзя/.test(V.legacyText), [V.legacy, V.legacyText?.slice(0, 300)]);
  check('П7. «Повысить цену» при ценнике 1,1 — ценник 1,18; чужая смена цен стирает ценник', !V.none && V.raised === 1.18 && V.dropped, V);
  check('П8. разница ниже шума месяца — «прибыль почти та же»', !V.none && /почти та же/.test(V.noise), V.noise);
  check('П10. вне города дела ценники и «Оставить этот набор» серые', !V.none && V.awayPrice.length >= 8 && V.awayPrice.every(Boolean) && V.awayAs.length === 1 && V.awayAs[0], [V.awayPrice, V.awayAs]);
  check('П10. спада после акции у кафе нет; «в следующем месяце покупают меньше»', !V.none && !V.goods && /В следующем месяце/.test(V.hang), [V.goods, V.hang]);

  // ---------- 7. отрисовка не пишет, нет случайных чисел, 24 месяца без NaN ----------
  const R = await ev(pg, () => {
    if (typeof fc329 !== 'function') return { none: true };
    s.enterprise152 = null; s.otherEnterprises168 = [];
    const b = T.open('shop', 'flowers', 1); T.monthG(b, 4);
    T.close(); render();
    const a = JSON.stringify(s);
    const n = T.countRandom(() => {
      render(); enterpriseMenu152(); T.close(); shopMenu329(b.id); T.close(); assortMenu329(b.id); T.close(); priceMenu329(b.id); T.close(); promoMenu329(b.id); T.close();
      fc329(b, { pl: 1.1 }); occItems329(); decisionItems24(); render();
    });
    const z = JSON.stringify(s);
    let nan = false;
    setLevel329(b, 1.05); own329(b).as = ['roses', 'custom'];
    for (let i = 0; i < 24; i++) {
      if (i % 5 === 0) own329(b).promo = { d: .2, t0: s.clock.ticks + 1, t1: s.clock.ticks + 1 };
      T.monthG(b, 1); if (!Number.isFinite(b.cash) || b.history.some(h => !Number.isFinite(h.sales) || !Number.isFinite(h.costs))) nan = true; if (b.status !== 'active') break;
    }
    return { same: a === z, n, nan };
  });
  check('отрисовка, карточка и окна 329 ничего не пишут', !R.none && R.same, R);
  check('прогнозы, окна и пункты 329 не тратят случайных чисел', !R.none && R.n === 0, R);
  check('24 месяца с ценником, ассортиментом и акциями — без NaN', !R.none && !R.nan, R);

  errorsAll.push(...errors);
  await ctx.close();
  await browser.close();
  const errs = [...new Set(errorsAll)].filter(e => !/favicon/.test(e));
  check('без ошибок страницы', !errs.length, errs.slice(0, 5));
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
