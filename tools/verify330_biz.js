// Проверки сборки 330 «Своё дело: события видов и театра» (biz330-data.js, biz330.js; строки в director277-data.js;
// точечно «330» — enterprise152.js, business272.js, fixes27575.js, troupe317.js). Игра раздаётся с диска:
//   node tools/verify330_biz.js          — с индексом цен 294;
//   INF=off node tools/verify330_biz.js  — без индекса;
//   BASE=1 — index.html без biz330*.js (проверки 330 падают: видно, что они ловят старое поведение).
// Что проверяется:
// • данные: у каждого из 24 видов дела не меньше пяти своих событий (254 по варианту + 330), id не повторяются,
//   действия — из прежних (254), порядок подключения, офлайн-список, кэш, строки director277-data.js, text_audit;
// • свой проход событий не тратит случайных чисел игры, дело идёт путём 254 (пункт, окно), ответ — свой бросок:
//   шанс на кнопке = исход; события не попадают в общий список 254 (прежний месяц бросает столько же кубиков);
// • театр: «Актёр заболел перед премьерой» — имя и спектакль в тексте, «Перенести премьеру» сдвигает премьеру 286;
// • управляющий 277c решает своё событие сам, без окна и без случайных чисел игры;
// • постоянные клиенты: «Свой человек» даёт спрос (h.reg330), запись; плохой сервис — уходит, запись, спрос ниже;
//   карточка «Постоянный зритель · Имя»; на премьере — строка о постоянных зрителях;
// • закрытие: «Закрыть дело?» с цифрами; вам и совладельцу — ровно то, что зачислило закрытие; своё помещение
//   продаётся (раньше пропадало), налог — сверх вложенного и помещения; закрытие по сроку — помещение гасит долг;
//   продажа при жизни — с помещением;
// • сотрудники: обычное помещение — до четырёх, на улице — до пяти, театр +1;
// • вклад владельца: в деле, открытом с 330, выплата себе — без налога, пока вложенное не вернулось; старое — как было;
// • отрисовка не пишет, 24 месяца без NaN, без ошибок страницы.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ORD = require('./order_check');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' };
const INDEX = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
let pass = 0, fail = 0;
const check = (label, ok, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); };
const ev = async (pg, fn, arg) => { try { return await pg.evaluate(fn, arg); } catch (e) { console.log('     (страница: ' + String(e.message).split('\n')[0].slice(0, 300) + ')'); return { error: String(e.message) }; } };

async function open(browser) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await det.install(ctx, { seed: 330 });
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    const body = rel === 'offline-game.js' ? '' : rel === 'index.html' && BASE ? INDEX.replace(/<script src="biz330(-data)?\.js[^"]*"><\/script>/g, '') : fs.readFileSync(f);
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
  await det.beforeBirth(pg, { seed: 330 });
  await pg.click('text=Родиться');
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock&&!document.querySelector('#country')");
  await det.afterBirth(pg);
  await pg.evaluate(() => {
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false; s.illness = null; s.skill = 60; s.age = 30; s.mood = 70;
    if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0;
    window.T = {
      open: (type = 'services', spec = null, staff = 0) => {
        s.cash = Math.max(s.cash, 1e7);
        const sp = spec || Object.keys(enterpriseSpecialties153[type] || {}).find(k => k !== 'school196' && (typeof enterpriseAvailable253 !== 'function' || enterpriseAvailable253(k))) || null;
        if (!startEnterprise152(type, 'Проверка', sp, ownedEnterprises168().length > 0)) return null;
        const b = s.enterprise152; b.mode263 = 'self'; b.staff155 = []; b.fit263 = 1; b.cash = 1e6;
        for (let k = 0; k < staff; k++) T.worker(b, k);
        s.pending = s.pending.filter(q => !['bzHire272', 'businessMode263', 'bzModel272'].includes(q.type));
        return b;
      },
      worker: (b, k) => { const p = { id: 'w330-' + b.id + '-' + k, name: 'Сотрудник' + k, role: 'Знакомый', alive: true, age: 30, gender: k % 2 ? 'm' : 'f', country: b.country, city18: b.city, privateCash: 0, bond: 40, memories: [], trait: ['', ''], inner: { trust: 50, affection: 50, strain: 0, desire: 0 } }; s.people.push(p); b.staff155.push(p.id); return p; },
      client: (b, trust, name = 'Анна') => { const p = { id: 'c330-' + b.id + '-' + name, name, role: 'Клиент', alive: true, age: 40, gender: 'f', country: b.country, city18: b.city, privateCash: 0, bond: 40, memories: [], trait: ['', ''], inner: { trust, affection: 50, strain: 0, desire: 0 } }; s.people.push(p); (b.clients154 ??= []).push(p.id); return p; },
      monthG: (b, n = 1) => { for (let i = 0; i < n; i++) { s.clock.ticks++; if (s.director277) s.director277.y = null; enterpriseLocationMonth168(b); s.pending = []; s.clock.month = (s.clock.month + 1) % 12; if (s.clock.month === 0) s.year++; } },
      theatre: () => { const id = businessCatalog253.find(x => x.type === 'culture253' && !/кинотеатр/i.test(x.name) && enterpriseAvailable253(x.id))?.id; return id ? T.open('culture253', id, 0) : null; },
      buttons: () => [...document.querySelectorAll('#modal button')].map(x => x.innerText.trim().replace(/\s+/g, ' ')),
      text: () => document.querySelector('#modal')?.innerText || '',
      close: () => { if ($('#modal').open) closeModal(); },
      countRandom: fn => { const r = Math.random; let n = 0; Math.random = () => { n++; return r(); }; try { fn(); } finally { Math.random = r; } return n; },
      logs: n => s.log.slice(0, n).map(e => e.title + ' | ' + e.text)
    };
  });
}

// DOCS=1 — собрать копию текстов для владелицы (docs/plans/business/texts-330.md) из biz330-data.js и выйти.
function docs() {
  const src = fs.readFileSync(path.join(ROOT, 'biz330-data.js'), 'utf8').replace(/^'use strict';/, '').replace(/\bconst (biz330\w+)=/g, 'G.$1=');
  const G = {}; new Function('G', src)(G);
  const names = { publishing: 'Издательство', photo: 'Фотостудия', design: 'Студия дизайна', salon: 'Парикмахерская', grooming: 'Груминг', repair: 'Мастерская', school: 'Школа', bookshop: 'Книжный', florist: 'Цветы', grocery: 'Продукты', food: 'Кафе и рестораны', cinema: 'Кинотеатр', theatre: 'Театр', leisure: 'Школы и досуг', trade: 'Магазины', mixed: 'Услуги и торговля', craft: 'Ремесленные мастерские', farm: 'Фермы', service: 'Салоны и услуги', lodging: 'Гостиницы', creative: 'Творческие студии', rental: 'Прокат', production: 'Малое производство', tourism: 'Экскурсии' };
  const out = ['# 330 «Своё дело: события видов и театра» — тексты', '', 'Копия biz330-data.js для владелицы (собирается: `DOCS=1 node tools/verify330_biz.js`). {T} — спектакль, {N} — имя, [м|ж] — по полу человека, {S} — фраза о скандале по стране.', '', '## События вида и театра', ''];
  for (const e of G.biz330Events) {
    out.push('### ' + e.title + ' (' + e.id + ')', '', 'Кому: ' + e.kinds.map(k => names[k] || k).join(', ') + '.', '', e.text, '');
    for (const c of e.ch) out.push('- **' + c[0] + '** — ' + (c[5] === c[6] ? c[5] : 'получилось: ' + c[5] + ' Не получилось: ' + c[6]));
    out.push('');
  }
  const T = G.biz330T, flat = (o, p = '') => Object.entries(o).flatMap(([k, v]) => typeof v === 'string' ? [[p + k, v]] : flat(v, p + k + '.'));
  out.push('## Постоянные клиенты, закрытие, сотрудники', '');
  for (const [k, v] of flat(T)) out.push('- `' + k + '` — ' + v);
  fs.writeFileSync(path.join(ROOT, 'docs/plans/business/texts-330.md'), out.join('\n') + '\n');
  console.log('docs/plans/business/texts-330.md — записано');
}
if (process.env.DOCS) { docs(); process.exit(0); }
(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без biz330*.js' : 'код: biz330*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  const errorsAll = [];
  // ---------- 0. порядок, офлайн, данные ----------
  {
    const order = ORD.scripts(INDEX);
    const d = order.indexOf('biz330-data.js'), f = order.indexOf('biz330.js'), c = order.indexOf('biz329.js'), q = order.indexOf('fixes27590-q.js'), k = order.indexOf('forks306.js');
    check('biz330-data.js, biz330.js — после biz329.js, перед fixes27590*.js и forks306.js', d > c && c > 0 && f === d + 1 && q > f && k > f && ORD.tail(order, f, k), [d, f, c, q, k, ORD.bad(order, f, k)]);
    const raw = fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'), off = JSON.parse(raw);
    check('офлайн: оба файла в offline-assets.json (одна строка, по алфавиту)', off.includes('biz330.js') && off.includes('biz330-data.js') && !raw.includes('\n') && JSON.stringify(off) === JSON.stringify([...off].sort()));
    const ver = src => { const m = String(src || '').match(/(\d+)\.(\d+)/); return m ? +m[1] * 1000 + +m[2] : 0; };
    check('кэш офлайн-версии — не ниже life-offline-317.74, director277-data.js ?v= не ниже 317.74', ver((fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8').match(/life-offline-[\d.]+/) || [''])[0]) >= 317074 && ver((INDEX.match(/director277-data\.js\?v=[\d.]+/) || [''])[0].split('=')[1]) >= 317074);
    const dir = fs.readFileSync(path.join(ROOT, 'director277-data.js'), 'utf8');
    check('director277-data.js: «Свой человек» — зарисовка, «Больше не приходит» — обычное', /\['sketch',\{g:'Своё дело',re:\/\^Свой человек · \/\}\]/.test(dir) && /\['ordinary',\{g:'Своё дело',re:\/\^Больше не приходит · \/\}\]/.test(dir));
    const audit = fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8');
    check('text_audit: biz330-data.js в LIVE_DATA и MARKUP_FILES', /LIVE_DATA = \{[^}]*'biz330-data\.js'/.test(audit) && /MARKUP_FILES = \{[^}]*'biz330-data\.js'/.test(audit));
    check('точечно «330»: enterprise152.js, business272.js, fixes27575.js, troupe317.js', ['enterprise152.js', 'business272.js', 'fixes27575.js', 'troupe317.js'].every(f => /staffLimit330/.test(fs.readFileSync(path.join(ROOT, f), 'utf8'))));
  }
  const { pg, ctx, errors } = await open(browser);
  await life(pg, 'de');
  const D = await ev(pg, () => {
    if (typeof biz330Events === 'undefined') return { none: true };
    const kinds = Object.keys(bzKinds272), byKind = {};
    // свои события 254 у одного варианта вида: у каталога 253 — два, у исходных видов — ни одного
    const own254 = k => { const v = businessCatalog253.find(x => { const b = { specialty: x.id, type: x.type }; return bzKind272(b) === k; }); return v ? businessEvents254.filter(e => e.businesses.includes(v.id)).length : 0; };
    for (const k of kinds) byKind[k] = own254(k) + biz330Events.filter(e => e.kinds.includes(k)).length;
    const ids = biz330Events.map(e => e.id), dup = ids.filter((x, i) => ids.indexOf(x) !== i);
    const ops = new Set(Object.values(businessPlans254).flat().map(t => t[0]).concat(['price', 'thanks', 'discount', 'writeoff']));
    const badOp = biz330Events.flatMap(e => e.ch.filter(c => !ops.has(c[2]) || ['hire', 'equipment', 'rent', 'rentAccept', 'branch', 'premises', 'partner', 'finance', 'close', 'sale'].includes(c[2])).map(c => e.id + ':' + c[2]));
    const badKind = biz330Events.filter(e => !businessPlans254[e.kind]).map(e => e.id);
    const inList = businessEvents254.filter(e => ids.includes(e.id)).length;
    return { byKind, low: Object.entries(byKind).filter(([k, n]) => n < 5).map(x => x[0]), dup, badOp, badKind, inList, n: kinds.length, idx: ids.every(id => businessIndex254[id]) };
  });
  check('24 вида дела — у каждого не меньше пяти своих событий (254 + 330)', !D.none && D.n === 24 && !D.low.length, D);
  check('id событий 330 не повторяются, вид 254 и действия — из прежних, без окон условий', !D.none && !D.dup.length && !D.badOp.length && !D.badKind.length, D);
  check('события 330 — в указателе 254, но не в общем списке (прежний месяц бросает столько же кубиков)', !D.none && D.idx && D.inList === 0, D);

  // ---------- 1. свой проход: путь 254, без случайных чисел игры, шанс = исход ----------
  const E = await ev(pg, () => {
    if (typeof pass330 !== 'function') return { none: true };
    s.enterprise152 = null; s.otherEnterprises168 = [];
    const b = T.open('shop', 'flowers', 1); T.monthG(b, 3);
    const keep = biz330Events.map(e => e.p);
    biz330Events.forEach(e => { e.p = 1; });
    let q = null, n0 = 0;
    try { n0 = T.countRandom(() => { s.clock.ticks++; pass330(); s.clock.ticks--; }); q = b.cases254.cases.find(c => /^E33/.test(c.event)); }
    finally { biz330Events.forEach((e, i) => { e.p = keep[i]; }); }
    if (!q) return { n0, noCase: true };
    const item = decisionItems24().find(i => i.ref?.kind === 'business254' && i.ref.id === q.id);
    businessOpen254(q.id); const btn = T.buttons(), txt = T.text(); T.close();
    // первый вариант с броском — подтвердить
    const e = businessIndex254[q.event];
    let idx = -1;
    for (let i = 0; i < e.choices.length; i++) { const p = businessPlan254(b, q, i); if (p && !['decline', 'ignore', 'loss', 'reduce', 'writeoff', 'thanks'].includes(p.op) && !businessWhy254(b, q, p)) { idx = i; break; } }
    let p = idx >= 0 ? businessPlan254(b, q, idx) : null, n1 = 0, ok = null;
    if (idx >= 0) { n1 = T.countRandom(() => businessCommit254(q.id, idx)); T.close(); ok = q.status === 'scheduled' && Number.isFinite(q.roll); }
    // итог в срок: как решил бросок
    let res = null;
    if (ok) { s.clock.ticks = q.due; const succ = q.roll < q.plan.p; businessApply254(b, q, succ); res = { succ, note: q.result, p: q.plan.p, shown: p.p }; }
    return { n0, ev: q.event, item: !!item, btn, txt: txt.slice(0, 200), n1, ok, res, stopped: s.clock.running === false };
  });
  check('свой проход создал дело путём 254 и пункт «Ожидают ответа»', !E.none && !E.noCase && E.item, E);
  check('свой проход и ответ не тратят случайных чисел игры', !E.none && E.n0 === 0 && E.n1 === 0, E);
  check('шанс на кнопке = шанс, по которому решился итог', !E.none && E.ok && E.res && E.res.p === E.res.shown, E);

  // ---------- 2. театр ----------
  const TH = await ev(pg, () => {
    if (typeof pass330 !== 'function') return { none: true };
    s.enterprise152 = null; s.otherEnterprises168 = [];
    const b = T.theatre(); if (!b) return { noTheatre: true };
    T.worker(b, 0); T.monthG(b, 2);
    const st = rep286State(b), t = s.clock.ticks;
    st.shows[0].prem = t + 1; st.shows[0].told = false;
    const e = biz330Events.find(x => x.id === 'E33301'), ctx = need330(b, e, t);
    if (!ctx) return { noCtx: true, shows: st.shows.map(x => x.prem), t };
    const q = offer330(b, e, ctx);
    businessOpen254(q.id); const txt = T.text(), btn = T.buttons(); T.close();
    const prem0 = st.shows[0].prem;
    businessCommit254(q.id, 1); T.close();
    const mod = b.cases254.modifiers.find(m => m.case === q.id + ':330');
    const lim = staffLimit330(b);
    return { txt, btn, prem0, prem1: st.shows[0].prem, mod: mod ? mod.demand : null, name: ctx.N, show: ctx.T, lim };
  });
  check('театр: «Актёр заболел перед премьерой» — имя актёра и спектакль в тексте', !TH.none && TH.txt && TH.txt.includes(TH.name) && TH.txt.includes(TH.show) && /слегла|слёг/.test(TH.txt), TH);
  check('театр: «Перенести премьеру на месяц» сдвигает премьеру 286 и даёт спад спроса на месяц', !TH.none && TH.prem1 === TH.prem0 + 1 && TH.mod === .96, TH);
  check('театр: обычное помещение — до пяти человек в труппе', !TH.none && TH.lim === 5, TH);

  // ---------- 3. управляющий ----------
  const MG = await ev(pg, () => {
    if (typeof pass330 !== 'function') return { none: true };
    s.enterprise152 = null; s.otherEnterprises168 = [];
    const b = T.open('shop', 'flowers', 1); T.monthG(b, 3); b.mode263 = 'manager';
    const e = biz330Events.find(x => x.id === 'E33004'); // поставки — обычное, его решает управляющий
    let q = null;
    const n = T.countRandom(() => { q = offer330(b, e, {}); });
    return { n, how: q?.manager277c?.how, status: q?.status, run: s.clock.running };
  });
  check('управляющий решает своё событие 330 сам, без случайных чисел игры', !MG.none && MG.n === 0 && !!MG.how && MG.status !== 'offered', MG);

  // ---------- 4. постоянные клиенты ----------
  const RG = await ev(pg, () => {
    if (typeof regMenu330 !== 'function') return { none: true };
    s.enterprise152 = null; s.otherEnterprises168 = [];
    const b = T.theatre(); if (!b) return { noTheatre: true };
    T.worker(b, 0); T.monthG(b, 2);
    const p = T.client(b, 76, 'Вера');
    T.monthG(b, 1); // «Свой человек» — запись
    const rec = s.log.find(e => e.title === 'Свой человек · Вера');
    T.monthG(b, 1);
    const h = b.history.at(-1);
    enterpriseMenu152(); const btn = T.buttons(); T.close();
    regMenu330(b.id, p.id); const card = T.text(); T.close();
    // премьера: постоянные зрители в зале
    const st = rep286State(b); st.shows.push({ id: st.shows[0].id, title: 'Проверка', start: s.clock.ticks, prem: s.clock.ticks + 1, cost: 0, by: 'owner', told: false });
    T.monthG(b, 1);
    const prem = s.log.find(e => /^Премьера спектакля · /.test(e.title));
    // плохой сервис — уходит
    p.inner.trust = 30; T.monthG(b, 1);
    const gone = s.log.find(e => /^Больше не приходит · Вера/.test(e.title));
    const leaveMod = b.cases254.modifiers.some(m => m.case === 'biz330leave');
    return { gone: gone?.text || '', left: !b.clients154.includes(p.id), leaveMod, rec: !!rec, reg: h.reg330, prem: prem?.text || '', btn, card: card.slice(0, 500), logs: T.logs(6) };
  });
  check('свой человек: запись «Свой человек · Вера», спрос дела выше (h.reg330)', !RG.none && RG.rec && RG.reg > 1, RG);
  check('карточка дела: «Постоянный зритель · Вера» ведёт в карточку постоянного зрителя', !RG.none && RG.btn.some(x => /^Постоянный зритель · Вера/.test(x)) && /Что даёт/.test(RG.card) && /Любит/.test(RG.card), RG);
  check('премьера своего театра: в зале — постоянные зрители', !RG.none && /постоянные зрители: .*Вера/.test(RG.prem), RG.prem);
  check('доверие упало — «Больше не приходит», уходит из списка, спрос ниже на 3 месяца', !RG.none && RG.left && /рассказывает знакомым/.test(RG.gone) && RG.leaveMod, RG);

  // ---------- 5. закрытие с цифрами, помещение, совладелец ----------
  const CL = await ev(pg, () => {
    if (typeof closeQuote330 !== 'function') return { none: true };
    s.enterprise152 = null; s.otherEnterprises168 = [];
    const b = T.open('services', 'repair', 1); T.monthG(b, 3);
    const partner = { id: 'pt330', name: 'Совладелец', role: 'Знакомый', alive: true, age: 40, gender: 'm', country: b.country, city18: b.city, privateCash: 0, memories: [], trait: ['', ''], inner: { trust: 60, affection: 50, strain: 0, desire: 0 } };
    s.people.push(partner); b.partner158 = { id: 'pt330', share: .25 };
    b.ownPremises266 = true; b.cash = 50000;
    const q = closeQuote330(b);
    enterpriseMenu152(); const opt = [...document.querySelectorAll('#modal button')].map(x => x.innerText.replace(/\s+/g, ' ')).find(x => /^Закрыть дело/.test(x)) || ''; T.close();
    show('Закрыть дело?', b.title + ' прекратит работу. Остаток счёта будет распределён по долям.', [{ label: 'Назад', fn: () => {} }]); const txt = T.text(); T.close();
    const c0 = s.cash, pc0 = partner.privateCash, t0 = tax266().business;
    const ok = closeEnterprise152(b.id);
    const you = s.cash - c0, pp = partner.privateCash - pc0, tb = tax266().business - t0;
    const rec = s.log.find(e => e.title === 'Своё дело закрыто');
    return { ok, q, you, pp, tb, base: q.tax / taxRate266(s.country), prem: q.prem, txt: txt.slice(0, 500), opt, rec: rec?.text || '', fx: fxRate86(b.country, partner.country) };
  });
  check('«Закрыть дело?»: вам и совладельцу — числами, помещение продаётся', !CL.none && /Вам придёт/.test(CL.txt) && /совладельцу/.test(CL.txt) && /помещение продаётся/.test(CL.txt), CL);
  check('карточка дела: у «Закрыть дело…» — сколько придёт', !CL.none && /Вам —/.test(CL.opt), CL.opt);
  check('закрытие зачислило вам ровно то, что в окне; совладельцу — его долю', !CL.none && CL.ok && Math.abs(CL.you - CL.q.you) < 1 && Math.abs(CL.pp - CL.q.partner * CL.fx) < 1, CL);
  check('своё помещение при закрытии продано (раньше пропадало), в записи — цена', !CL.none && CL.prem > 0 && /Своё помещение продано за/.test(CL.rec), CL.rec);
  check('налог: облагается только сверх вложенного и помещения — как в окне', !CL.none && Math.abs(CL.tb - CL.base) < 2 && CL.tb < CL.you - 1, CL);

  const SD = await ev(pg, () => {
    if (typeof closeQuote330 !== 'function') return { none: true };
    // закрытие по сроку: помещение гасит долг — дело закрывается с разделом остатка
    s.enterprise152 = null; s.otherEnterprises168 = [];
    const b = T.open('services', 'repair', 0); T.monthG(b, 3);
    b.ownPremises266 = true; const prem = premisesPrice266(b); b.cash = -Math.round(prem * .4);
    b.final272 = { at: s.clock.ticks - 3, until: s.clock.ticks };
    const c0 = s.cash, exp = closeQuote330(b).you;
    bzCloseDebt272(b);
    const debt = (s.bills || []).concat(s.debts || []).some(x => /business312/.test(JSON.stringify(x)) && x.created === s.clock.ticks);
    const closed = b.status === 'closed', got = s.cash - c0;
    // продажа при жизни — с помещением
    const b2 = T.open('services', 'repair', 0); T.monthG(b2, 3);
    b2.ownPremises266 = true; b2.cash = 20000;
    const q2 = closeQuote330(b2, true);
    bzSellMenu272(b2); const sellTxt = T.text(); T.close();
    const c1 = s.cash; bzSell272(b2.id); const got2 = s.cash - c1;
    const rec = s.log.find(e => e.title === 'Своё дело продано');
    return { closed, got, exp, debt, q2, got2, sellTxt: sellTxt.slice(0, 500), rec: rec?.text || '' };
  });
  check('закрытие по сроку: помещение гасит долг, остаток — вам, без долга', !SD.none && SD.closed && !SD.debt && Math.abs(SD.got - SD.exp) < 1 && SD.got > 0, SD);
  check('продажа при жизни — с помещением: в окне цифры, зачислено ровно столько', !SD.none && /помещение покупатель берёт/.test(SD.sellTxt) && /Вам придёт/.test(SD.sellTxt) && Math.abs(SD.got2 - SD.q2.you) < 1 && SD.q2.prem > 0 && /помещение покупатель взял/.test(SD.rec), SD);

  // ---------- 6. сотрудники ----------
  const SF = await ev(pg, () => {
    if (typeof staffLimit330 !== 'function') return { none: true };
    s.enterprise152 = null; s.otherEnterprises168 = [];
    const b = T.open('services', 'repair', 0); T.monthG(b, 2); b.cash = 1e7;
    const hired = []; for (let i = 0; i < 6; i++) hired.push(hireEnterprise155(b.id));
    const n = enterpriseStaff155(b).length;
    enterpriseMenu152(); const txt = T.text(); T.close();
    b.space157 = 'street'; const street = staffLimit330(b); b.space157 = 'compact'; const compact = staffLimit330(b); b.space157 = 'standard';
    return { hired, n, street, compact, team: /Команда: 4\/4/.test(txt) };
  });
  check('сотрудники: в обычном помещении — четверо, пятого нет; на улице — пять, в компактном — три', !SF.none && SF.n === 4 && SF.street === 5 && SF.compact === 3 && SF.team, SF);

  // ---------- 7. вклад владельца и налог ----------
  const TX = await ev(pg, () => {
    if (typeof capPure330 !== 'function') return { none: true };
    s.enterprise152 = null; s.otherEnterprises168 = [];
    const b = T.open('services', 'repair', 0); T.monthG(b, 3);
    const cap = bzCapital27512(b);
    const t0 = tax266().business; b.cash = 1e6; selectEnterprise168(b.id); drawEnterprise152(b.id); const d1 = tax266().business - t0;
    const old = T.open('services', 'repair', 0); delete old.v330; T.monthG(old, 3);
    const t1 = tax266().business; old.cash = 1e6; selectEnterprise168(old.id); drawEnterprise152(old.id); const d2 = tax266().business - t1;
    return { v330: b.v330, cap, d1, d2 };
  });
  check('вклад владельца: в деле с 330 выплата себе без налога, пока вложенное не вернулось; в старом — как было', !TX.none && TX.v330 === 330 && TX.d2 > 0 && TX.d1 < TX.d2 - 1, TX);

  // ---------- 7б. месяц дела тратит столько же случайных чисел, сколько без 330 ----------
  const RN = await ev(pg, () => {
    if (typeof B330 === 'undefined') return { none: true };
    s.enterprise152 = null; s.otherEnterprises168 = [];
    const b = T.open('shop', 'flowers', 1); T.monthG(b, 3); T.client(b, 80, 'Ида'); T.client(b, 50, 'Юлия'); T.monthG(b, 2);
    const z = JSON.stringify(b), cl = JSON.stringify(s.people.filter(p => (b.clients154 || []).includes(p.id))), t0 = s.clock.ticks;
    const restore = () => { const o = JSON.parse(z); for (const k of Object.keys(b)) delete b[k]; Object.assign(b, o); s.clock.ticks = t0; };
    // первый вызов после заготовки заводит общее состояние (люди, круги) — он прогревочный, не считается
    T.countRandom(() => { s.clock.ticks++; B330.month(b); }); restore();
    const fix = () => { const r = Math.random; let a = 12345; Math.random = () => { a = (a * 16807) % 2147483647; return a / 2147483647; }; return () => { Math.random = r; }; };
    let un = fix(); const n1 = T.countRandom(() => { s.clock.ticks++; B330.month(b); }); un(); restore();
    un = fix(); const n2 = T.countRandom(() => { s.clock.ticks++; enterpriseLocationMonth168(b); }); un(); restore();
    un = fix(); const n3 = T.countRandom(() => { s.clock.ticks++; B330.month(b); }); un(); restore();
    return { n1, n2, n3 };
  });
  check('месяц дела тратит столько же случайных чисел, сколько без 330', !RN.none && RN.n1 === RN.n2 && RN.n2 === RN.n3, RN);

  // ---------- 8. отрисовка не пишет, 24 месяца без NaN ----------
  const R = await ev(pg, () => {
    if (typeof regMenu330 !== 'function') return { none: true };
    s.enterprise152 = null; s.otherEnterprises168 = [];
    const b = T.open('shop', 'flowers', 1); T.monthG(b, 4); T.client(b, 80, 'Лев');
    T.monthG(b, 1); T.close(); render();
    const a = JSON.stringify(s);
    const n = T.countRandom(() => { render(); enterpriseMenu152(); T.close(); regMenu330(b.id, 'c330-' + b.id + '-Лев'); T.close(); bzWarnMenu272(b); T.close(); bzSellMenu272(b); T.close(); closeQuote330(b); decisionItems24(); render(); });
    const z = JSON.stringify(s);
    let nan = false;
    for (let i = 0; i < 24; i++) { s.clock.ticks++; autonomousMonth(); s.clock.ticks--; T.monthG(b, 1); s.pending = []; if (!Number.isFinite(b.cash) || b.history.some(h => !Number.isFinite(h.sales) || !Number.isFinite(h.costs))) nan = true; if (b.status !== 'active') break; }
    return { same: a === z, n, nan };
  });
  check('отрисовка, карточка и окна 330 ничего не пишут и не тратят случайных чисел', !R.none && R.same && R.n === 0, R);
  check('24 месяца с событиями и постоянными клиентами — без NaN', !R.none && !R.nan, R);

  errorsAll.push(...errors);
  await ctx.close();
  await browser.close();
  const errs = [...new Set(errorsAll)].filter(e => !/favicon/.test(e));
  check('без ошибок страницы', !errs.length, errs.slice(0, 5));
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
