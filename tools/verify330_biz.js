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
    if (e.alt) out.push('', 'Другой вариант текста (275.92: собирается и он): ' + (e.alt.text || ''), '- получилось: ' + (e.alt.ok || '') + ' Не получилось: ' + (e.alt.fail || ''));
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
    const keep = biz330Events.map(e => e.p), rate = biz330Cfg.rate;
    biz330Events.forEach(e => { e.p = 1; }); biz330Cfg.rate = 1e9;
    let q = null, n0 = 0;
    try { n0 = T.countRandom(() => { s.clock.ticks++; pass330(); s.clock.ticks--; }); q = b.cases254.cases.find(c => /^E33/.test(c.event)); }
    finally { biz330Events.forEach((e, i) => { e.p = keep[i]; }); biz330Cfg.rate = rate; }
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
  check('карточка дела: «Постоянная зрительница · Вера» ведёт в карточку постоянного зрителя', !RG.none && RG.btn.some(x => /^Постоянная зрительница · Вера/i.test(x)) && /Что даёт/i.test(RG.card) && /Любит/i.test(RG.card) /* 454: прописные «Масла» — без регистра */, RG);
  check('премьера своего театра: в зале — постоянные зрители', !RG.none && /(постоянные зрители: .*Вера|постоянная зрительница Вера)/.test(RG.prem), RG.prem);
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
    enterpriseMenu152(); const opt = [...document.querySelectorAll('#modal button')].map(x => x.innerText.replace(/\s+/g, ' ')).find(x => /^Закрыть дело/i.test(x)) || ''; T.close();
    show('Закрыть дело?', b.title + ' прекратит работу. Остаток счёта будет распределён по долям.', [{ label: 'Назад', fn: () => {} }]); const txt = T.text(); T.close();
    const c0 = s.cash, pc0 = partner.privateCash, t0 = tax266().business;
    const ok = closeEnterprise152(b.id);
    const you = s.cash - c0, pp = partner.privateCash - pc0, tb = tax266().business - t0;
    const rec = s.log.find(e => e.title === 'Своё дело закрыто');
    return { ok, q, you, pp, tb, base: q.tax / taxRate266(s.country), prem: q.prem, txt: txt.slice(0, 500), opt, rec: rec?.text || '', fx: fxRate86(b.country, partner.country) };
  });
  check('«Закрыть дело?»: вам и совладельцу — числами, помещение продаётся', !CL.none && /Вам придёт/.test(CL.txt) && /совладельцу/.test(CL.txt) && /помещение продаётся/.test(CL.txt), CL);
  check('карточка дела: у «Закрыть дело…» — сколько придёт', !CL.none && /Вам —/i.test(CL.opt), CL.opt);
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
    const t0 = tax266().business, f0 = tax266().free330 || 0; b.cash = 1e6; selectEnterprise168(b.id); drawEnterprise152(b.id); const g1 = tax266().business - t0, d1 = g1 - ((tax266().free330 || 0) - f0);
    const old = T.open('services', 'repair', 0); delete old.v330; T.monthG(old, 3);
    const t1 = tax266().business; old.cash = 1e6; selectEnterprise168(old.id); drawEnterprise152(old.id); const d2 = tax266().business - t1;
    return { v330: b.v330, cap, d1, d2, g1 };
  });
  check('вклад владельца: в деле с 330 выплата себе без налога, пока вложенное не вернулось; в старом — как было', !TX.none && TX.v330 === 330 && TX.d2 > 0 && TX.d1 < TX.d2 - 1, TX);
  check('П13. без налога — строкой t.free330: доход дела для образа жизни 282 и стажа 283 (t.business) — целиком', !TX.none && Math.abs(TX.g1 - TX.d2) < TX.d2 * .01 && TX.d1 < TX.g1 - 1, TX);

  // ---------- П. После проверки ----------
  const P = await ev(pg, () => {
    if (typeof pass330 !== 'function') return { none: true };
    const out = {};
    // П2. Свой слот: дело 330 в работе не меняет кубики прежнего месяца 254.
    s.enterprise152 = null; s.otherEnterprises168 = [];
    const b = T.open('shop', 'flowers', 1); T.monthG(b, 3);
    const e4 = biz330Events.find(x => x.id === 'E33004');
    const q = offer330(b, e4, {}); businessCommit254(q.id, 0); T.close();
    const z = JSON.stringify(b.cases254), t0 = s.clock.ticks, run = (withMine) => {
      b.cases254 = JSON.parse(z); if (!withMine) b.cases254.cases = b.cases254.cases.filter(c => !/^E33/.test(c.event));
      delete b.e330; s.clock.ticks = t0;
      let a = 777; const r = Math.random; Math.random = () => { a = (a * 16807) % 2147483647; return a / 2147483647; };
      let n = 0; const seq = [];
      try { for (let m = 0; m < 6; m++) { s.clock.ticks++; const keep = biz330Events.map(e => e.p); biz330Events.forEach(e => { e.p = 0; }); try { n += T.countRandom(() => businessMonth254()); } finally { biz330Events.forEach((e, i) => { e.p = keep[i]; }); } seq.push(b.cases254.cases.filter(c => !/^E33/.test(c.event)).map(c => c.event + ':' + c.status).join(',')); } }
      finally { Math.random = r; }
      return { n, seq: seq.join('|') };
    };
    const A = run(true), B = run(false);
    out.slot = { A: A.n, B: B.n, same: A.seq === B.seq };
    b.cases254 = JSON.parse(z); s.clock.ticks = t0;
    // П2. Частота: сумма шансов 330 ≤ половины суммы шансов 254 у каждого вида.
    out.rate = [];
    for (const v of businessCatalog253.concat(Object.keys(enterpriseSpecialties153.shop).map(id => ({ id, type: 'shop' })), Object.keys(enterpriseSpecialties153.services).map(id => ({ id, type: 'services' })), Object.keys(enterpriseSpecialties153.studio).map(id => ({ id, type: 'studio' })))) {
      const bb = { specialty: v.id, type: v.type }, k = bzKind272(bb);
      const base = businessEvents254.filter(e => !e.businesses.length || e.businesses.includes(v.id)).reduce((n, e) => n + e.p, 0);
      const mine = biz330Events.filter(e => e.kinds.includes(k)).reduce((n, e) => n + e.p, 0) * scale330(bb);
      if (mine > base * .5 + 1e-9) out.rate.push(v.id + ':' + k + ':' + mine.toFixed(4) + '/' + base.toFixed(4) + ':' + scale330(bb));
    }
    // П3. Жалоба без ответа: доверие постоянных ниже в следующем месяце.
    s.enterprise152 = null; s.otherEnterprises168 = [];
    const f = T.open('food253', null, 1); T.monthG(f, 3);
    const c = T.client(f, 75, 'Ада'); T.monthG(f, 1);
    const q3 = offer330(f, biz330Events.find(x => x.id === 'E33011'), {});
    const i3 = q3 ? businessIndex254[q3.event].choices.findIndex((x, i) => businessPlan254(f, q3, i)?.op === 'ignore') : -1;
    const tr0 = c.inner.trust; if (q3) { businessCommit254(q3.id, i3); T.close(); } T.monthG(f, 1);
    out.ign = { q: !!q3, tr0, tr1: c.inner.trust };
    // П4. Неудача без «Счёт ждёт» — счёта нет; с ним — есть.
    const rec = (id) => { s.enterprise152 = null; s.otherEnterprises168 = []; const bb = T.open('studio', 'design', 1); T.monthG(bb, 3); const qq = offer330(bb, biz330Events.find(x => x.id === id), {}); if (!qq) return null; businessCommit254(qq.id, 0); T.close(); s.clock.ticks = qq.due; businessApply254(bb, qq, false); return bb.cases254.receivables.some(r => r.id === qq.id + ':invoice'); };
    out.inv = { e33007: rec('E33007') };
    { s.enterprise152 = null; s.otherEnterprises168 = []; const bb = T.open('shop', 'flowers', 1); T.monthG(bb, 3); const qq = offer330(bb, biz330Events.find(x => x.id === 'E33100'), {}); if (qq) { businessCommit254(qq.id, 0); T.close(); s.clock.ticks = qq.due; businessApply254(bb, qq, false); out.inv.e33100 = bb.cases254.receivables.some(r => r.id === qq.id + ':invoice'); } }
    // П5. Продажа с долгом и своим помещением: долг до цены — покупателю, помещение — сверху.
    s.enterprise152 = null; s.otherEnterprises168 = [];
    const d = T.open('services', 'repair', 0); T.monthG(d, 3); d.ownPremises266 = true;
    const price = bzSalePrice272(d), prem = premisesPrice266(d); d.cash = -Math.round(price * .5);
    const q5 = closeQuote330(d, true), c5 = s.cash; bzSell272(d.id);
    out.sale = { got: s.cash - c5, exp: q5.you, want: (Math.max(0, -Math.round(price * .5) + price) + prem) * fxRate86(d.country), debt: q5.debt };
    // П6. Закрытие по сроку, помещение покрыло долг — след 312 «по сроку».
    s.enterprise152 = null; s.otherEnterprises168 = [];
    const g = T.open('services', 'repair', 0); T.monthG(g, 3); g.ownPremises266 = true; g.cash = -Math.round(premisesPrice266(g) * .3); g.final272 = { at: s.clock.ticks - 3, until: s.clock.ticks };
    bzCloseDebt272(g);
    out.forced = { status: g.status, how: g.close312?.how, rec: (s.log.find(e => e.title === 'Своё дело закрыто') || {}).text || '' };
    // П9. «Перенести премьеру» после премьеры — серая; «следующая» — не возвращённый хит.
    s.enterprise152 = null; s.otherEnterprises168 = [];
    const th = T.theatre(); T.worker(th, 0); T.monthG(th, 2);
    const st = rep286State(th), tt = s.clock.ticks; st.shows[0].prem = tt + 1;
    const q9 = offer330(th, biz330Events.find(x => x.id === 'E33301'), need330(th, biz330Events.find(x => x.id === 'E33301'), tt));
    st.shows[0].prem = tt;
    out.post = q9 ? why330(th, q9, 1) : 'нет дела';
    st.shows.forEach(x => { x.back2861 = tt; x.prem = tt + 1; });
    out.nextBack = need330(th, biz330Events.find(x => x.id === 'E33301'), tt);
    // П10. Управляющий: вариант со спадом спроса из fx — не нейтральный; «Сыграть роль самостоятельно» при управляющем — серая.
    const p10 = q9 ? businessPlan254(th, q9, 1) : null;
    th.mode263 = 'manager';
    out.mgr = { neutral: p10 ? managerNeutral277c(p10) : null, self: q9 ? why330(th, q9, 2) : '' };
    th.mode263 = 'self';
    // П11. Тендер: свой текст; подпись в общем указателе не меняется.
    s.enterprise152 = null; s.otherEnterprises168 = [];
    const ten = T.theatre(); T.monthG(ten, 2);
    const q11 = offer330(ten, biz330Events.find(x => x.id === 'E33304'), {});
    if (q11) { businessOpen254(q11.id); out.ten = { btn: T.buttons(), txt: T.text().slice(0, 300), label: businessIndex254.E33304.choices[0].label, grant: biz330Cfg.grant.has(ten.country) }; T.close(); }
    // П12. Людей больше предела — предупреждение, никого не увольняют.
    s.enterprise152 = null; s.otherEnterprises168 = [];
    const o = T.open('services', 'repair', 5); o.space157 = 'compact'; T.monthG(o, 1);
    enterpriseMenu152(); out.over = { txt: /Людей больше, чем помещается: 5 из 3/.test(T.text()), n: enterpriseStaff155(o).length, hire: hireEnterprise155(o.id) }; T.close();
    // П14. Ушедшего «своего» заменяет новый человек: у дела столько же клиентов.
    s.enterprise152 = null; s.otherEnterprises168 = [];
    const r = T.open('shop', 'flowers', 0); T.monthG(r, 2); const a1 = T.client(r, 80, 'Ян'); T.client(r, 50, 'Ия'); T.monthG(r, 1);
    const n0 = r.clients154.length; a1.inner.trust = 20; r.lastStory154 = s.clock.ticks; /* 275.93: история 154 в этот месяц не приводит третьего клиента (шанс по Math.random — тест мигал) */
    const nr = T.countRandom(() => T.monthG(r, 1));
    out.repl = { n0, n1: r.clients154.length, gone: !r.clients154.includes(a1.id) };
    return out;
  });
  check('П2. свой слот: дело 330 в работе не меняет кубики прежнего месяца 254 (тот же счёт и те же дела)', !P.none && P.slot.A === P.slot.B && P.slot.same, P.slot);
  check('П2. частота: шансы событий 330 у каждого вида — не больше половины шансов его событий 254', !P.none && !P.rate.length, P.rate);
  check('П3. «Не обращать внимания» на жалобу — доверие постоянных ниже в следующем месяце', !P.none && P.ign.q && P.ign.tr1 < P.ign.tr0, P.ign);
  check('П4. неудача без «Счёт ждёт» — счёта к оплате нет, с ним — есть', !P.none && P.inv.e33007 === true && P.inv.e33100 === false, P.inv);
  check('П5. продажа с долгом и помещением: max(0, касса + цена) + помещение, как в окне', !P.none && Math.abs(P.sale.got - P.sale.exp) < 1 && Math.abs(P.sale.got - P.sale.want) < 1, P.sale);
  check('П6. закрытие по сроку, помещение покрыло долг — след 312 «по сроку», в записи — срок предупреждения', !P.none && P.forced.status === 'closed' && P.forced.how === 'forced' && /Срок предупреждения вышел/.test(P.forced.rec), P.forced);
  check('П9. «Перенести премьеру» после премьеры — серая; возвращённый хит — не «премьера»', !P.none && P.post === 'Премьера уже прошла' && P.nextBack === null, [P.post, P.nextBack]);
  check('П10. управляющий: вариант со спадом спроса — не нейтральный; «Сыграть роль самостоятельно» — не при управляющем', !P.none && P.mgr.neutral === false && P.mgr.self === 'Дело ведёт управляющий', P.mgr);
  check('П11. грант: в стране без дотаций — тендер своим текстом; подпись в общем указателе не меняется', !P.none && P.ten && P.ten.label === 'Подать заявку' && (P.ten.grant ? P.ten.btn.some(x => /^Подать заявку/i.test(x)) : P.ten.btn.some(x => /^Участвовать в тендере/i.test(x)) && /тендер/i.test(P.ten.txt)), P.ten);
  check('П12. людей больше предела: предупреждение в карточке, никого не уволили, нанять нельзя', !P.none && P.over.txt && P.over.n === 5 && P.over.hire === false, P.over);
  check('П14. ушедшего «своего человека» заменил новый: клиентов столько же', !P.none && P.repl.gone && P.repl.n1 === P.repl.n0, P.repl);
  // П8. Месяц хода: события по сезону — по месяцу, который будет на экране после хода.
  const M8 = await ev(pg, () => {
    if (typeof month330 !== 'function') return { none: true };
    const bm = businessMonth254; let seen = null;
    businessMonth254 = function (...a) { seen = month330(); return bm.apply(this, a); };
    s.pending = []; T.close();
    try { advanceMonth(); } finally { businessMonth254 = bm; }
    T.close(); s.pending = [];
    return { seen, after: s.clock.month };
  });
  check('П8. сезон событий — месяц после хода, а не прежний', !M8.none && M8.seen === M8.after, M8);
  { const dtxt = fs.readFileSync(path.join(ROOT, 'biz330-data.js'), 'utf8');
    check('П11. тексты: «Посреди спектакля {T}», «Вокруг спектакля {T}» (275.92), «со спектаклем {T}», «пьесы {T}»', /Посреди спектакля \{T\}/.test(dtxt) && /Вокруг спектакля \{T\}/.test(dtxt) && /со спектаклем \{T\}/.test(dtxt) && /автора пьесы \{T\}/.test(dtxt));
    const g = dtxt.split('\n').filter(l => /'dispute',0,0,/.test(l));
    check('П11. «требовать оплату» (dispute) — с деньгами, если итог о них говорит', !g.some(l => /(оплатил|заплатил)/.test(l)), g); }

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
    T.monthG(b, 1); T.close(); if (s.clock) s.clock.choiceActive = false; render();
    const a = JSON.stringify(s);
    const n = T.countRandom(() => { render(); enterpriseMenu152(); T.close(); regMenu330(b.id, 'c330-' + b.id + '-Лев'); T.close(); bzWarnMenu272(b); T.close(); bzSellMenu272(b); T.close(); closeQuote330(b); decisionItems24(); render(); });
    const z = JSON.stringify(s);
    if (a !== z) { const A = JSON.parse(a), Z = JSON.parse(z), d = []; const walk = (x, y, p) => { if (d.length > 8) return; if (JSON.stringify(x) === JSON.stringify(y)) return; if (x && y && typeof x === 'object' && typeof y === 'object') { for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); } else d.push(p + ': ' + JSON.stringify(x)?.slice(0, 60) + ' → ' + JSON.stringify(y)?.slice(0, 60)); }; walk(A, Z, 's'); window.__diff330 = d; }
    let nan = false;
    for (let i = 0; i < 24; i++) { s.clock.ticks++; autonomousMonth(); s.clock.ticks--; T.monthG(b, 1); s.pending = []; if (!Number.isFinite(b.cash) || b.history.some(h => !Number.isFinite(h.sales) || !Number.isFinite(h.costs))) nan = true; if (b.status !== 'active') break; }
    return { same: a === z, n, nan, diff: window.__diff330 };
  });
  check('отрисовка, карточка и окна 330 ничего не пишут и не тратят случайных чисел', !R.none && R.same && R.n === 0, R);
  check('24 месяца с событиями и постоянными клиентами — без NaN', !R.none && !R.nan, R);

  // ---------- П1. Откат на прежнюю сборку (origin/main) с делами 330 в сохранении ----------
  // Прежняя сборка из офлайн-кэша получает от сервис-воркера новейший fixes27590-q.js (кэш установки): здесь — та же
  // подмена. OLD_REF — прежняя сборка (по умолчанию ff24dcc — последняя сборка до 330); SKIP_OLD=1 — без этого раздела.
  if (!BASE && !process.env.SKIP_OLD) {
    const SAVE = await ev(pg, () => {
      s.enterprise152 = null; s.otherEnterprises168 = [];
      const f = T.open('shop', 'flowers', 1); T.monthG(f, 3);
      const q1 = offer330(f, biz330Events.find(x => x.id === 'E33004'), {}); businessCommit254(q1.id, 0); T.close();
      const th = T.theatre(); T.worker(th, 0); T.monthG(th, 2);
      const q2 = offer330(th, biz330Events.find(x => x.id === 'E33309'), {}); T.close();
      s.pending = []; if (s.clock) { s.clock.choiceActive = false; s.clock.running = false; }
      return { json: JSON.stringify(s), st: [q1.status, q2 && q2.status], month: s.clock.month, ticks: s.clock.ticks, ids: [f.id, th.id] };
    });
    const { execSync } = require('child_process');
    const OLD = path.join(require('os').tmpdir(), 'v330old-' + process.pid);
    let oldOk = true;
    try { fs.mkdirSync(OLD, { recursive: true }); execSync('git archive ' + (process.env.OLD_REF || 'ff24dcc') + ' | tar -x -C ' + OLD, { cwd: ROOT, stdio: 'ignore' }); } catch (e) { oldOk = false; }
    check('П1. прежняя сборка для отката — git archive ' + (process.env.OLD_REF || 'ff24dcc'), oldOk);
    if (oldOk) {
      const octx = await browser.newContext({ viewport: { width: 390, height: 844 } });
      await det.install(octx, { seed: 330 });
      await octx.route('**/*', r => {
        const u = new URL(r.request().url());
        if (u.hostname !== 'game.local') return r.abort();
        const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
        const fsrc = rel === 'fixes27590-q.js' ? path.join(ROOT, rel) : path.join(OLD, rel);
        if (!fs.existsSync(fsrc)) return r.fulfill({ status: 404, body: '' });
        r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(fsrc), headers: { 'content-type': TYPES[path.extname(fsrc)] || 'application/octet-stream' } });
      });
      const opg = await octx.newPage();
      const oerr = [];
      opg.on('pageerror', e => oerr.push(String(e.message)));
      opg.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) oerr.push('console: ' + m.text()); });
      await opg.goto('http://game.local/index.html');
      await opg.waitForFunction("typeof start==='function'&&(document.querySelector('#country')||(typeof s!=='undefined'&&s&&s.clock))");
      await life(opg, 'de');
      const R1 = await ev(opg, ([json, ids]) => {
        s = JSON.parse(json); s.pending = [];
        const m0 = s.clock.month, t0 = s.clock.ticks, out = { old330: typeof biz330Events !== 'undefined' };
        render();
        out.items = decisionItems24().filter(i => i.ref?.kind === 'business254').map(i => i.title);
        for (const id of ids) { selectEnterprise168(id); enterpriseMenu152(); if ($('#modal').open) closeModal(); businessJournal254(id); out.journal = (out.journal || 0) + document.querySelectorAll('#modal button').length; if ($('#modal').open) closeModal(); }
        for (let i = 0; i < 3; i++) { s.pending = []; if ($('#modal').open) closeModal(); s.clock.choiceActive = false; advanceMonth(); if ($('#modal').open) closeModal(); s.pending = []; }
        render();
        const cs = ownedEnterprises168().flatMap(b => b.cases254?.cases || []).filter(q => /^E33/.test(q.event));
        out.after = cs.map(q => q.event + ':' + q.status);
        out.month = ((m0 + 3) % 12) === s.clock.month; out.ticks = s.clock.ticks - t0;
        out.paid = ownedEnterprises168().some(b => (b.cases254?.ledger || []).some(r => /E33/.test(String(r.case || '')) && r.note === 'Оплата по делу'));
        return out;
      }, [SAVE.json, SAVE.ids]);
      check('П1. откат: прежняя сборка с делами 330 — отрисовка, «Ожидают ответа», «Дела предприятия», 3 месяца без ошибок', !R1.error && !R1.old330 && !oerr.length, { R1, oerr: oerr.slice(0, 4) });
      check('П1. откат: календарь верный (+3 месяца), дела 330 закрыты без денег', !R1.error && R1.month && R1.ticks === 3 && R1.after.length === 2 && R1.after.every(x => /cancelled|expired/.test(x)) && !R1.paid, { R1, save: SAVE.st });
      await octx.close();
    }
    try { fs.rmSync(OLD, { recursive: true, force: true }); } catch (e) {}
  }

  errorsAll.push(...errors);
  await ctx.close();
  await browser.close();
  const errs = [...new Set(errorsAll)].filter(e => !/favicon/.test(e));
  check('без ошибок страницы', !errs.length, errs.slice(0, 5));
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
