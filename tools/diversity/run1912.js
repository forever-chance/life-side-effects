// 385: GOAL385=1 — «игрок ставит цели»: раз в полгода, пока целей меньше трёх, — работа, своё дело, другое жильё, жить вместе.
// 385: PLANS385=1 — ещё window.__plans385On («Свои планы»), AUTO385=some|much — уровень «Самостоятельности» (window.__auto325Lvl);
//   в итоге — pl385 (s.plans385, цели 296, своё дело). К имени файла — _pl.
// 381: FON381=1 — ещё window.__fon381On («Фон III»), к имени файла — _f381.
// 20.12: FAM=1 (FAMP — доля, по умолчанию .6) — «живой игрок» ведёт семейную жизнь: с частью зёрен ищет пару, съезжается
//   (к себе или к партнёру 377; нет своего жилья — снимает; доверие или напряжение мешают — свидания), женится, говорит о детях
//   («Предложить год подготовки» 323 — согласие партнёра 275.62), заводит 1–3 детей: зачатие, после 10 попыток — ЭКО, у двух
//   женщин — донорское ЭКО, у двух мужчин — усыновление вдвоём или суррогатное материнство, где по закону можно. В W.player — fam,
//   kidsWant, fl (журнал семейных ходов). К имени файла — _fam.
// 379: TURN379=1 — ещё window.__turn379On («Возрастные переломы»): окна переломов отвечает стенд, как любые окна; к имени
//   файла — _turn.
// 378: INVEST378=1 — ещё window.__invest378On («Вложения и траты»); «живой игрок» (PROBE=3) с чётным зерном вкладывает (window.__INV):
//   раз в год лишнее сверх 12 месяцев корзины — 70% в фонд, 30% в облигации, с 30 лет при работе — автопополнение на четверть
//   месяца; с 67 — автопополнение снято (траты из накоплений сами продают вложения). К имени файла — _inv.
//   В W.nw — inv (вложения) и dd (траты из накоплений за жизнь).
// 377: MOVE377=1 — ещё window.__move377On («Переехать к партнёру»): живой игрок (PROBE=3) переезжает к партнёру, когда к себе нельзя; к имени файла — _mv.
// 375: FON375=1 — ещё window.__fon375On («Фон II»), к имени файла — _fon.
// 19.12 «почему жизни одинаковые» после 350–373: копия run1212.js — флаги всех систем до 373 (fu352, chg351, w353, idol354/367,
// wed359, bday361, step363), класс режиссёра 277 у каждой записи, записи, которые режиссёр не пустил, возрасты окон и пунктов.
// 12.12 «почему жизни одинаковые»: стенд сверки №17 (проверяющий D) + учёт окон, пунктов, работ, мест, капитала.
// node run1212.js ROOT OUTDIR cc:startAge:seed[:gender] ... ; env MAX=85 ACT=.25 FLAGS=1|0 PROBE=1 (проба) | PROBE=3 (проба + «живой игрок», с STEPS=3)
const fs = require('fs'), path = require('path');
const { chromium } = require(process.env.PW || 'playwright');
// 528: W=390 — стенд на ширине телефона (высота 844, касания); без W — 1280×900, как было.
const vp528 = () => { const w = +(process.env.W || 1280); return w < 700 ? { viewport: { width: w, height: 844 }, hasTouch: true, isMobile: true } : { viewport: { width: w, height: 900 } }; };
const ROOT = path.resolve(process.argv[2]), OUTD = path.resolve(process.argv[3]);
const SPECS = process.argv.slice(4);
const MAX = +(process.env.MAX || 85), ACT = process.env.PASSIVE === '1' ? 0 : +(process.env.ACT || .25), FLAGS = process.env.FLAGS !== '0', TLIM = +(process.env.TLIM || 3600) * 1000;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
// 382: PASSIVE=1 — «пассивный игрок»: ничего не нажимает сам (ACT=0, без пробы и «живого игрока»), окна очереди, которые
//   останавливают время, закрывает последним вариантом («оставить как есть»), пункты «Ожидают ответа» не открывает.
//   CHAR382=1 — ещё window.__char382On («Характер решает»). К имени файла — _pas и _ch.
const PASSIVE = process.env.PASSIVE === '1';
const HARNESS = fs.readFileSync(path.join(ROOT, 'tools/harness.js'), 'utf8').replace(/console\.log\(/g, '(()=>{})(').replace('const b = btns[rnd(btns.length)];', 'const b = window.__PASSIVE ? btns[btns.length - 1] : btns[rnd(btns.length)];').replace("filter(b => !/Пропускать в будущем/.test(b.textContent))", "filter(b => !/Пропускать в будущем|Прожить заново|Вернуть более раннюю|Вернуться к развилке|Восстановить/.test(b.textContent) && !/forkAsk439|forkGo439|pointRestore27574|pointsMenu27574|forksMenu439/.test(b.getAttribute('onclick') || ''))").replace("/setSpeed|toggleClock|setTab|loadMenu|about\\(|start\\(/", "/setSpeed|toggleClock|setTab|loadMenu|about\\(|start\\(|forksMenu439|pointsMenu27574|forkAsk439/") /* 24.12: стенд не возвращается к развилкам и ранним копиям */;

function tracker() {
  const W = window.__SV = { seen: new WeakSet(), logs: [], snaps: [], months: [], stuck: [], stuckN: 0, lastAge: -1, big: [] };
  W.cls = new WeakMap(); W.rej = {}; W.itemAge = {}; W.qseen = new WeakSet(); W.q = {}; W.qAge = {};
  const lg = log;
  log = function (title, text, tag, major, ref) { let cls = ''; try { cls = recordClass277(title, tag, major, typeof ctx277 !== 'undefined' ? ctx277 : [], ref); } catch (e) { cls = '?'; } const b = s.log[0]; window.__cls277 = ''; const r = lg.apply(this, arguments); try { if (window.__cls277) cls = window.__cls277; if (s.log[0] && s.log[0] !== b) W.cls.set(s.log[0], cls); else { const k = cls + '|' + String(title).split(' · ')[0].slice(0, 60); W.rej[k] = (W.rej[k] || 0) + 1; } } catch (e) {} return r; }; W.items = {}; W.itemSeen = {}; W.jobs = []; W.jk = ''; W.nw = []; W.places = []; W.pk = '';
  const rp = resolvePending;
  resolvePending = function (...a) {
    try { for (const q of (s.pending || [])) { if (q && typeof q === 'object' && !W.qseen.has(q)) { W.qseen.add(q); const k = String(q.type); const idk = ['id', 'findId', 'personId', 'petId', 'n', 'k', 'ref327', 'app', 'from', 'leave', 'end', 'businessId', 'caseId', 'offerId', 'pid', 'key'].map(f => q[f] == null ? '' : typeof q[f] === 'object' ? '' : String(q[f])).join('|'); if (idk.replace(/\|/g, '')) { W.qk = W.qk || {}; if (W.qk[k + idk]) { W.qdup = (W.qdup || 0) + 1; continue; } W.qk[k + idk] = 1; } W.q[k] = (W.q[k] || 0) + 1; (W.qAge[k] = W.qAge[k] || []).length < 30 && W.qAge[k].push(s.age); } } } catch (e) {}
    return rp.apply(this, a);
  };
  const base = advanceMonth;
  advanceMonth = function (...a) {
    const c0 = s.cash, t0 = s.clock && s.clock.ticks;
    // 568: R568 — строки «Финансов» по возрасту (как balance559) и прогноз на месяц против факта раз в 3 месяца.
    let f568 = null;
    if (window.__R568) { try { const L = lines27514(); const pk = (o, arr) => { for (const x of arr || []) { const k = String(x.label || x.id).split(' · ')[0]; o[k] = (o[k] || 0) + (+x.v || 0); } }; const y = (W.bal = W.bal || {})[s.age] = W.bal[s.age] || { inc: {}, out: {}, m: 0 }; y.m++; pk(y.inc, L.inc); pk(y.out, L.out); } catch (e) { W.balErr = String(e && e.message); }
      try { if (s.clock.ticks % 3 === 0 && !s.clock.yearDue) { const F = forecast27514(1); if (F && F[0]) f568 = { cash: F[0].cash, inc: F[0].inc, out: F[0].out, by: s.birthMonth }; } } catch (e) { W.fcErr = String(e && e.message); } }
    const out = base.apply(this, a);
    if (f568) { try { let oth = null; try { oth = JSON.parse(JSON.stringify(s.chg351 && s.chg351.cash && s.chg351.cash.other || null)); } catch (e) {} (W.fc = W.fc || []).length < 400 && W.fc.push({ age: s.age, t: s.clock.ticks, y: s.year, m: s.clock.month, F: Math.round(f568.cash), A: Math.round(s.cash), c0: Math.round(c0), inc: Math.round(f568.inc), out: Math.round(f568.out), mexp: Math.round(c().cost / 12), yd: !!s.clock.yearDue, oth, titles: s.log.slice(0, 4).map(e => e.title), ch: Math.abs(s.cash - f568.cash) > Math.max(5, .02 * c().cost / 12) ? (() => { try { return JSON.stringify(s.chg351 && s.chg351.cash).slice(0, 2500); } catch (e) { return ''; } })() : '' }); } catch (e) {} }
    try {
      for (const it of (decisionItems24() || [])) { const r = it && it.ref; if (!r) continue; const key = r.kind + ':' + (r.id ?? '') ; if (W.itemSeen[key]) continue; W.itemSeen[key] = 1; W.items[r.kind] = (W.items[r.kind] || 0) + 1; (W.itemAge[r.kind] = W.itemAge[r.kind] || []).length < 400 && W.itemAge[r.kind].push(s.age); }
      const j = s.job; const jk = j ? (j.professionId || j.title) + '|' + (j.employer || '') : '';
      if (jk !== W.jk) { W.jk = jk; W.jobs.push([s.age, s.clock.ticks, j ? j.professionId || '' : '', j ? String(j.title).slice(0, 50) : '', j ? Math.round(j.salary || 0) : 0, j ? String(j.employer || '').slice(0, 40) : '']); }
      let city = ''; try { city = residenceCity(); } catch (e) {}
      const pk = s.country + '|' + city + '|' + (s.housing && s.housing.mode);
      if (pk !== W.pk) { W.pk = pk; W.places.push([s.age, s.country, city, s.housing && s.housing.mode]); }
      if (s.clock.month === 0) {
        let debt = 0, props = 0, biz = 0; try { debt = estateDebts58('player', s.country).reduce((n, d) => n + d.amount, 0); } catch (e) {} try { props = (s.properties || []).reduce((n, p) => n + propertyValue(p), 0); } catch (e) {} try { biz = ownedEnterprises168().filter(b => b.status === 'active').reduce((n, b) => n + (b.cash || 0), 0); } catch (e) {}
        let P = null; try { P = currentPartner(); } catch (e) {}
        let inc = null, outx = null; try { const L = lines27514(); inc = Math.round(L.inc.reduce((n, x) => n + (x.v || 0), 0)); outx = Math.round(L.out.reduce((n, x) => n + (x.v || 0), 0)); } catch (e) {}
        let inv = 0, dd = 0; try { inv = typeof value378 === 'function' ? Math.round(value378()) : 0; dd = Math.round((s.invest378 && s.invest378.dd) || 0); } catch (e) {}
        /* 577: уровень образа жизни, вклады 455, траты 577 */ let ls577 = '', dep577 = 0, sp577 = 0, kid577 = 0; try { ls577 = s.lifestyle282 ? s.lifestyle282.level : ''; dep577 = typeof depNow455 === 'function' && s.money455 ? Math.round(depNow455()) : 0; sp577 = Math.round((s.fix577 && s.fix577.tot) || 0); kid577 = Math.round((s.fix577 && s.fix577.kidTot) || 0); } catch (e) {}
        W.nw.push({ ls577, dep577, sp577, kid577, inv, dd, inc, out: outx, t: s.clock.ticks, age: s.age, cc: s.country, cash: Math.round(s.cash), props: Math.round(props), debt: Math.round(debt), biz: Math.round(biz), mexp: Math.round(c().cost / 12), wage: Math.round(c().wage / 12), sal: s.job ? Math.round(s.job.salary || 0) : 0, prof: s.job ? s.job.professionId || s.job.title : '', h: Math.round(s.health), mood: Math.round(s.mood), part: P ? (P.married ? 'm' : P.cohabit ? 'c' : 'p') : '', kids: s.people.filter(p => /^(Ребенок|Сын|Дочь)$/.test(p.role || '')).length, hm: s.housing && s.housing.mode, ill: s.illness ? 1 : 0, prac: s.practice343 && s.practice343.cur ? 1 : 0, study: (() => { try { return path16().study ? 1 : 0; } catch (e) { return 0; } })() });
      }
    } catch (e) {}
    try {
      const cost = (typeof c === 'function' ? c().cost : 0) / 12;
      const d = s.cash - c0;
      W.months.push([s.age, Math.round(s.cash), Math.round(d), Math.round(cost)]);
      if (cost > 0 && Math.abs(d) > 18 * cost) W.big.push({ age: s.age, year: s.year, m: s.clock.month, d: Math.round(d), cost: Math.round(cost), cash: Math.round(s.cash), titles: s.log.slice(0, 6).map(e => e.title), o351: (() => { try { return JSON.parse(JSON.stringify(s.chg351 && s.chg351.cash && s.chg351.cash.other || null)); } catch (e) { return null; } })(), debts: (s.debts || []).map(x => [x.type, x.billKind32 || '', x.country, Math.round(x.balance || 0), x.repayment35 ? Math.round(x.repayment35.monthly || 0) : null]).slice(0, 12) });
    } catch (e) {}
    return out;
  };
  W.collect = function () {
    const L = s.log || [];
    for (let i = L.length - 1; i >= 0; i--) {
      const e = L[i];
      if (!e || typeof e !== 'object' || W.seen.has(e)) continue;
      W.seen.add(e);
      W.logs.push({ age: e.age, y: e.year, t: String(e.title), x: String(e.text || '').slice(0, 400), g: e.tag || '', mj: !!e.major, c: W.cls.get(e) || '' });
    }
    if (s.age !== W.lastAge) {
      W.lastAge = s.age;
      let debts = 0; try { for (const d of s.debts || []) debts += +d.balance || 0; } catch (e) {}
      const P = (s.people || []).find(p => p.alive && p.role === 'Партнер');
      W.snaps.push({ age: s.age, y: s.year, cc: s.country, cash: Math.round(s.cash), cost: Math.round(c().cost), job: s.job ? s.job.title + ' ' + Math.round(s.job.salary || 0) : '', debts: Math.round(debts), nd: (s.debts || []).length, mood: Math.round(s.mood), health: Math.round(s.health), partner: P ? P.name + (P.married ? '*' : '') : '', people: s.people.length, alive: s.people.filter(p => p.alive).length, kids: s.people.filter(p => p.alive && /^(Ребенок|Сын|Дочь)$/.test(p.role)).length, prac: s.practice343 && s.practice343.cur ? s.practice343.cur.pid : "", housing: s.housing && s.housing.mode, bills: (() => { let n = 0, o = 0; try { for (const d of s.debts || []) if (d.type === 'bill32' && d.balance > .01) { const v = d.balance * debtRatio(d); n += v; if (!d.repayment35 || d.repayment35.status !== 'active') o += v; } } catch (e) {} return [Math.round(n), Math.round(o)]; })() /* 578: старые счета [всего, без графика] в деньгах страны */ });
    }
    // время: стоит без причины?
    try {
      const modal = document.querySelector('#modal').open;
      if (!s.dead && !modal && !s.pending.length && s.clock && !s.clock.running) {
        const op = typeof openStops27567 === 'function' ? openStops27567() : null;
        const ho = typeof holds27563 === 'function' ? holds27563() : null;
        if (!op && !ho) {
          W.stuckN++;
          if (W.stuck.length < 12) W.stuck.push({ acts: (window.__H && __H.actions || []).slice(-6), age: s.age, y: s.year, m: s.clock.month, ra: s.clock.resumeAfterChoice, st: JSON.stringify(s.clock.stop27563 || null).slice(0, 200), gone: s.clock.gone27567, items: (decisionItems24() || []).slice(0, 8).map(i => (i.ref && i.ref.kind) + ':' + String(i.title || i.label || '').slice(0, 60)) });
          // как игрок — снова пуск
          try { toggleClock(); } catch (e) {}
        }
      }
    } catch (e) { W.stuck.push({ err: String(e).slice(0, 200) }); }
  };
}


function probe() {
  // Игрок, который отвечает на пункты «Ожидают ответа» и пользуется новыми системами.
  const P = window.__PR = window.__PR || { k: 0, log: [], lastAsk: -99, lastPrac: -99, opened: {} };
  P.k++;
  if (s.dead || document.querySelector('#modal').open || s.pending.length) return;
  const T = s.clock.ticks;
  try {
    // 1) пункт «Ожидают ответа» — как игрок (половина)
    const items = (decisionItems24() || []).filter(i => i && i.ref);
    if (items.length && Math.random() < .5) {
      const it = items[Math.floor(Math.random() * items.length)];
      P.opened[it.ref.kind] = (P.opened[it.ref.kind] || 0) + 1;
      if (typeof openDecision24 === 'function') { try { openDecision24(it.ref.kind, it.ref.id); } catch (e) { P.log.push('openDecision ' + it.ref.kind + ' ' + String(e).slice(0, 200)); } }
      if (document.querySelector('#modal').open) return;
    }

    // 0) жильё: взрослый без адреса — снимаем самое дешёвое, что по карману (раз в год)
    if (window.__RENT && s.age >= 19 && s.housing && (['unstable42', 'none'].includes(s.housing.mode) || window.__SCRIPT && s.age >= 22 && ['parents', 'host'].includes(s.housing.mode) && (() => { try { return !!currentPartner(); } catch (e) { return false; } })()) && T - (P.lastRent || -99) > 12) {
      P.lastRent = T;
      try {
        let best = null;
        for (const kind of ['room', 'flat']) { const m = market41('rent', kind); for (const q of (m && m.listings) || []) { const x = houseMoveQuote41(q); if (x && x.needed <= s.cash && (!best || q.rent < best.rent)) best = q; } }
        P.log.push(s.age + ' rent ' + (best ? Math.round(best.rent) + ' ' + rentHouse41(best) : 'none') + ' cash ' + Math.round(s.cash));
        if (document.querySelector('#modal').open) return;
      } catch (e) { P.log.push('rent err ' + String(e).slice(0, 200)); }
    }
    // 2) своя практика: без работы, взрослый, раз в 3 года пробуем
    if (window.__prac343On && s.age >= 20 && s.age < 66 && !s.job && typeof cur343 === 'function' && !cur343() && T - P.lastPrac > 36 && (!window.__G || window.__G.style === 'drifter' || T - window.__G.lastJob > 24 && s.age >= 25)) {
      P.lastPrac = T;
      for (const pid of ['dogwalker38', 'cleaner', 'courier', 'tutor', 'nanny54', 'copy', 'landscaper', 'careworker', 'photographer']) {
        if (!why343(pid)) { const ok = start343(pid); P.log.push(s.age + ' practice ' + pid + ' ' + ok); break; }
      }
    }
    // 3) займ: денег меньше 2 месяцев расходов — просим (раз в 2 года)
    if (window.__money344On && s.age >= 18 && typeof askList344 === 'function' && s.cash < c().cost / 6 && T - P.lastAsk > 24) {
      P.lastAsk = T;
      P.log.push(s.age + ' askList'); askList344();
    }

    // 4) семья (PROBE=2): пара, съехаться, брак, дети, жильё, развод в 48+
    if (window.__P2 && s.age >= 18) {
      const click = re => { const b = [...document.querySelectorAll('#modal .options button:not([disabled])')].find(x => re.test(x.textContent)); if (b) { b.click(); return true; } return false; };
      const pl = window.__PL = window.__PL || { pair: -99, coh: -99, mar: -99, kid: -99, buy: -99, div: 0, log: [] };
      let P = null; try { P = currentPartner(); } catch (e) {}
      if (!P && s.age <= 50 && T - pl.pair > 12) {
        pl.pair = T;
        const cand = s.people.filter(p => p.alive && p.id !== 'player' && p.age >= 18 && Math.abs(p.age - s.age) <= 10 && !p.married && compatible(p) && ['Друг', 'Знакомый', 'Знакомство'].includes(p.role)).sort((a, b) => (b.bond || 0) - (a.bond || 0));
        let cand2 = cand;
        if (window.__SCRIPT && !cand2.length) cand2 = s.people.filter(p => p.alive && p.id !== 'player' && p.age >= 20 && Math.abs(p.age - s.age) <= 12 && !p.married && p.country === s.country && compatible(p) && !(typeof relative2757 === 'function' && relative2757(p)) && !/Партнер|Бывш/.test(p.role || ''));
        if (window.__FORCE && s.age >= 22) { try { const np = socialPerson115('Знакомство', s.age + 1); np.gender = s.gender === 'm' ? 'f' : 'm'; np.orientation = 'hetero'; np.married = false; np.npcMarried54 = false; np.unavailable18 = false; np.rejected = false; np.romance18 = Object.assign(np.romance18 || {}, { dates: 2, mutual: true }); np.inner = Object.assign(np.inner || {}, { trust: 75, affection: 75, strain: 5 }); np.bond = 70; cand2 = [np]; pl.log.push(s.age + ' forced ' + np.name + ' ' + np.age + ' ' + np.city18); } catch (e) { pl.log.push('force err ' + String(e).slice(0, 200)); } }
        if (!cand2.length) pl.log.push(s.age + ' no cand');
        for (const p of cand2.slice(0, 3)) { if (typeof relationshipReasons63 === 'function' && relationshipReasons63(p).length) { pl.log.push(s.age + ' why ' + relationshipReasons63(p)[0]); continue; } const r = window.__SCRIPT ? acceptRelationship63(p.id) : askPair316(p.id); pl.log.push(s.age + ' pair ' + p.name + ' ' + r + ' -> ' + (currentPartner() || {}).name); break; }
      } else if (P && !P.cohabit && T - pl.coh > 12 && !(window.__P2m && T % 2)) { pl.coh = T; try { const r = requestHousehold54('cohabit', true); pl.log.push(s.age + ' cohabit ' + r); } catch (e) { pl.log.push('coh err ' + e); } }
      else if (P && !P.married && T - pl.mar > 12 && s.age >= 22 && T - pl.pair > 12) { pl.mar = T; marriageDialog(P.id); const ok = click(/Сделать предложение/); pl.log.push(s.age + ' marry ' + ok + ' ' + P.married); if (document.querySelector('#modal').open) return; }
      else if (P && P.married && s.age <= 42 && T - pl.kid > 8 && s.people.filter(p => p.alive && /^(Ребенок|Сын|Дочь)$/.test(p.role)).length < 2) { pl.kid = T; try { fertilityMenu('natural'); const ok = click(/^(Попробовать|Начать|Попытка)/); pl.log.push(s.age + ' conceive ' + ok); } catch (e) { pl.log.push('kid err ' + e); } if (document.querySelector('#modal').open) return; }
      else if (P && P.married && !(s.properties || []).some(x => !x.share274) && T - pl.buy > 24 && s.age < 60) {
        pl.buy = T;
        try { const L = ['flat', 'house'].flatMap(k => { const m = market41('buy', k); return (m && m.listings) || []; }).slice().sort((a, b) => a.purchase - b.purchase); const q = L[0];
          if (!q) pl.log.push(s.age + ' buy none'); if (q) { let ok = false; if (s.cash >= q.purchase * 1.04) ok = buyHouse41(q); else { try { ok = mortgageBuy43(q, .2, 20, true); } catch (e) { ok = 'err ' + e; } } pl.log.push(s.age + ' buy ' + Math.round(q.purchase) + ' cash ' + Math.round(s.cash) + ' -> ' + ok); } } catch (e) { pl.log.push('buy err ' + String(e).slice(0, 200)); }
      }
      else if (P && P.married && s.age >= (window.__SCRIPT ? 44 : 48) && !pl.div && T - (P.marriedTick || 0) > 0) { pl.div = 1; breakup(P.id); const bb = [...document.querySelectorAll('#modal .options button:not([disabled])')].find(x => /^\s*Расстаться/.test(x.textContent) && !/друз/.test(x.textContent)); const ok = !!bb; if (bb) bb.click(); pl.log.push(s.age + ' breakup ' + ok + ' role ' + P.role); }
    }
  } catch (e) { P.log.push('probe err ' + String(e && e.stack || e).slice(0, 300)); }
}


function dates20(P, G, T, FL) {
  // свидание с партнёром раз в 3 месяца, когда отношения просели (доверие, напряжение)
  if (T - (G.date20 ?? -99) < 3) return; G.date20 = T;
  const run = typeof forceRun276 === 'function' ? forceRun276 : f => f();
  for (const k of ['dateWalk', 'restaurant', 'cinema', 'home']) { try { let ok = false; run(() => { ok = planMeeting53(P.id, k); }); if (ok) { FL('date20 ' + k); break; } } catch (e) {} }
  if (document.querySelector('#modal').open) closeModal();
}
function fam20(P, G, T, L) {
  // Семейный ход «живого игрока» (FAM=1): съехаться → (свадьба) → разговор о детях → зачатие / ЭКО / донор / усыновление.
  // true — что-то сделано в этом месяце.
  const FL = m => { if (G.fl.length < 200) G.fl.push(s.age + ' ' + m); L(m); };
  const kids = s.people.filter(p => p.alive && /^(Ребенок|Сын|Дочь)$/.test(p.role)).length;
  if (!P.cohabit && T - G.coh >= 4 && s.age >= 19) {
    G.coh = T; let to = false;
    let w3 = '', w7 = 'нет 377'; try { w3 = heroCohabitWhy323(P) || ''; } catch (e) {} try { if (window.__move377On && typeof toPartnerWhy377 === 'function') w7 = toPartnerWhy377(P) || ''; } catch (e) {}
    if (!w7 && (w3 || G.cohF || Math.random() < .5)) to = true;
    if (w3 && w7) {
      FL('coh why ' + String(w3).slice(0, 50) + ' | ' + String(w7).slice(0, 50));
      // как живой человек: снять своё жильё, чтобы съехаться; если мешают доверие или напряжение — свидание
      if (/своё или съёмн/.test(w3) && s.housing && ['parents', 'host'].includes(s.housing.mode) && T - (G.rent20 ?? -99) >= 6) {
        G.rent20 = T;
        try { let best = null; for (const kind of ['flat', 'room']) { const m = market41('rent', kind); for (const q of (m && m.listings) || []) { const x = houseMoveQuote41(q); if (x && x.needed <= s.cash * .8 && (!best || q.rent < best.rent)) best = q; } } if (best) { const r = rentHouse41(best); FL('rent own ' + r); if (document.querySelector('#modal').open) closeModal(); return true; } else FL('rent none'); } catch (e) { FL('rent err ' + String(e).slice(0, 80)); }
      }
      if (/Доверие|Напряжение/.test(w3 + w7)) dates20(P, G, T, FL);
      return false;
    }
    try { if (to) { const r = toPartnerAsk377(P.id, { auto: true }); FL('to partner ' + r); G.cohF = !r ? 0 : G.cohF; if (document.querySelector('#modal').open) closeModal(); } else { const r = requestHousehold54('cohabit', true); G.cohF = !r; FL('cohabit ' + r); } } catch (e) { FL('coh err ' + String(e).slice(0, 80)); }
    return true;
  }
  if (P.cohabit && !P.married && !(s.wed359 && s.wed359.eng && s.wed359.eng.st === 'eng') && T - G.mar >= 9 && s.age >= 21 && Math.random() < .8) {
    G.mar = T; try { marriageDialog(P.id); const b = [...document.querySelectorAll('#modal button:not([disabled])')].find(b => /Сделать предложение/.test(b.textContent)); if (b) b.click(); FL('marry ' + !!b + ' ' + P.married); } catch (e) { FL('marry err ' + String(e).slice(0, 80)); }
    return true;
  }
  if (kids >= G.kidsWant || s.age > 46 || T - G.kid < 3) return false;
  let busy = false; try { busy = fertilityBusy(); } catch (e) {}
  if (busy) return false;
  let x = null; try { x = pair27519(); } catch (e) { return false; }
  const her = x.kind === 'mf' ? (s.gender === 'f' ? s.age : P.age) : s.age;
  if (her > 44 && x.kind === 'mf') return false;
  // согласие партнёра: «не готов», «не хочет (больше) детей» — разговор и год подготовки 323
  let why = ''; try { why = typeof consentWhy27562 === 'function' ? consentWhy27562(P) : (consent27519(P) ? '' : 'нет'); } catch (e) {}
  if (why) {
    if (T - G.kask < 6) return false;
    G.kask = T; let kw = ''; try { kw = kidsWhy323(P); } catch (e) { kw = 'err'; }
    if (kw) { FL('kidsWhy ' + kw.slice(0, 60) + ' | ' + why.slice(0, 50)); if (/напряжени/i.test(kw)) dates20(P, G, T, FL); return false; }
    try { const r = kidsAsk323(P.id); FL('kidsAsk ' + r + ' consent ' + !!P.childConsent + ' | ' + why.slice(0, 50)); } catch (e) { FL('kidsAsk err ' + String(e).slice(0, 80)); }
    if (document.querySelector('#modal').open) closeModal();
    return true;
  }
  G.kid = T;
  try {
    if (x.kind === 'mf') {
      const method = (G.tries >= 10 && her >= 32) || (G.tries >= 18) ? 'ivf' : 'natural';
      const w = typeof ownWhy27562 === 'function' ? ownWhy27562(method) : '';
      if (w) { FL('own ' + method + ' ' + w.slice(0, 60)); if (method === 'ivf' && /денег/.test(w)) { G.tries = 0; } return false; }
      fertilityMenu(method);
      const b = [...document.querySelectorAll('#modal button:not([disabled])')].find(b => /^\s*(Попробовать в этом месяце|Оплатить цикл ЭКО)/.test(b.textContent));
      if (b) { b.click(); G.tries++; FL('conceive ' + method + ' try ' + G.tries); } else FL('conceive nobtn');
      if (document.querySelector('#modal').open) closeModal();
      return true;
    }
    if (x.kind === 'ff' && G.tries < 4 && typeof startDonor27519 === 'function') { const r = startDonor27519(s.country); G.tries++; FL('donor ' + r); if (r) return true; }
    if (typeof startAdoption27519 === 'function') { const r = startAdoption27519('pair'); FL('adopt ' + r + ' ' + (r ? '' : (adoptWhy27519(x, 'pair') || 'money'))); if (r) return true; }
    if (x.kind === 'mm' && typeof surrBest27519 === 'function') { const q = surrBest27519(x); if (q && expenseAvailable231() >= q.cost) { const r = startSurrogacy27519(q.dest); FL('surrogacy ' + q.dest + ' ' + r); return !!r; } FL('surrogacy none ' + (q ? Math.round(q.cost) : '-')); }
  } catch (e) { FL('kid err ' + String(e).slice(0, 120)); }
  return false;
}

function player() {
  // «Живой игрок»: стиль на жизнь (career/steady/family/drifter), работа, учёба, пара, дети, жильё — без сценарного развода.
  if (s.dead || document.querySelector('#modal').open || s.pending.length) return;
  const G = window.__G = window.__G || (() => { const r = Math.random(); const style = r < .3 ? 'career' : r < .6 ? 'steady' : r < .85 ? 'family' : 'drifter'; return { style, kidsWant: style === 'family' ? 2 + Math.floor(Math.random() * 2) : Math.floor(Math.random() * 3), partner: style === 'drifter' ? Math.random() < .3 : Math.random() < .85, uni: style === 'career' ? .9 : style === 'steady' ? .35 : style === 'family' ? .3 : .1, field: ['computing', 'medicine', 'law', 'engineering', 'business', 'education', 'arts', 'trade', 'service', 'health'][Math.floor(Math.random() * 10)], log: [], lastJob: -1, jT: -99, cT: -99, fT: -99, pT: -99, coh: -99, mar: -99, kid: -99, buy: -99 }; })();
  // 20.12 FAM=1: часть жизней (зерно, доля FAMP — по умолчанию .6) ведёт семейную жизнь как живой человек: ищет пару,
  //   съезжается, женится, говорит о детях («Предложить год подготовки» 323 — согласие партнёра), заводит одного-двух детей.
  if (window.__FAM && G.fam == null) { G.fam = Math.random() < window.__FAM; if (G.fam) { G.partner = true; const r = Math.random(); G.kidsWant = r < .2 ? 1 : r < .85 ? 2 : 3; } else { G.kidsWant = Math.random() < .2 ? 1 : 0; } G.kask = -99; G.tries = 0; G.fl = []; }
  window.__STYLE = G.style;
  const T = s.clock.ticks, run = typeof forceRun276 === 'function' ? forceRun276 : f => f();
  const L = m => { if (G.log.length < 300) G.log.push(s.age + ' ' + m); };
  try {
    if (s.job) G.lastJob = T;
    const x = path16();
    const busy = (x.study && x.study.status !== 'paused') || s.studyTrack;
    // учёба
    for (const a of x.applications) { if (a.status === 'offered') { try { acceptStudy16(a.id); L('acceptStudy'); } catch (e) {} } if (a.status === 'accepted' && !busy) for (const pay of ['family', 'loan', 'self']) { try { run(() => studyStart16(a.id, pay)); } catch (e) {} if (path16().study || s.study) { L('study ' + pay); break; } } }
    if (s.age >= 17 && s.age <= 24 && !busy && Math.random() < G.uni && !hasDiploma16(null, 'bachelor') && T - G.cT >= 6 && !x.applications.some(a => ['submitted', 'offered', 'accepted', 'enrolled', 'waitlist', 'conditional'].includes(a.status))) {
      G.cT = T;
      try { const ps = programs16.filter(p => p.country === s.country && p.level === 'bachelor' && !p.retired2791 && p.city === residenceCity()).map(p => [p, admission16(p)]).filter(([p, r]) => !r.why.length).sort((a, b) => (b[0].field === G.field) - (a[0].field === G.field) || b[1].probability - a[1].probability); if (ps[0]) { run(() => apply16(ps[0][0].id)); L('apply uni ' + ps[0][0].field); } } catch (e) { L('uni err ' + String(e).slice(0, 80)); }
    }
    // работа
    if (s.age >= 18 && s.age < 66 && !busy && G.style !== 'drifter') {
      for (const a of x.jobApplications) {
        try { if (a.status === 'interview') run(() => interview16(a.id));
          if (a.status === 'offered' && (!s.job || (G.style === 'career' && a.vacancy.salary > (s.job.salary || 0) * 1.1))) { acceptJob16(a.id); L('accept ' + a.vacancy.title + ' ' + Math.round(a.vacancy.salary)); }
          if (a.status === 'accepted') { run(() => startJob16(a.id)); L('start ' + (s.job && s.job.title)); } } catch (e) {}
      }
      const want = !s.job || (G.style === 'career' && T % 12 === 0);
      if (want && T - G.jT >= 2 && !x.jobApplications.some(a => ['submitted', 'interview', 'interviewing', 'offered', 'accepted'].includes(a.status))) {
        G.jT = T;
        try {
          const f = (x.diplomas.find(d => d.level !== 'certificate') || {}).field || G.field;
          x.view.field = f; x.view.country = s.country; x.view.format = 'near'; makeVacancies16();
          const part = G.style === 'family' && currentPartner() && s.people.some(p => p.alive && /^(Ребенок|Сын|Дочь)$/.test(p.role) && p.age < 12);
          const cand = x.vacancies.filter(v => v.country === s.country && (part ? (v.fraction28 || 1) <= .75 : true) && !jobEligibility16(v).why.length && v.salary > (s.job ? s.job.salary * 1.1 : 0)).sort((a, b) => b.salary - a.salary);
          const v = G.style === 'career' ? cand[0] : cand[Math.floor(Math.random() * Math.min(4, cand.length))];
          if (v) { run(() => applyJob16(v.id)); L('applyJob ' + v.title); }
        } catch (e) { L('job err ' + String(e).slice(0, 80)); }
      }
    }
    // пара
    if (s.age >= 18 && s.age <= 55 && G.partner) {
      let P = null; try { P = currentPartner(); } catch (e) {}
      if (!P && T - G.pT >= 2) {
        G.pT = T;
        try {
          const r = romanceState18(); if (!r.search) { r.search = true; refreshRomance18(); } if (T % 3 === 0) refreshRomance18();
          const known = s.people.filter(q => q.alive && q.romance18 && romanceEligible18(q));
          const m = known.find(q => q.romance18.mutual && q.romance18.dates >= 2);
          if (m) { run(() => proposeRelationship18(m.id)); const b = [...document.querySelectorAll('#modal .options button:not([disabled])')].find(b => /Предложить отношения|Предложить встречаться/.test(b.textContent)); if (b) b.click(); L('propose ' + m.name + ' -> ' + ((currentPartner() || {}).name || '-')); }
          else if (!s.clock.tasks.some(t => ['romanceDate18', 'date'].includes(t.kind))) {
            const q = known.filter(q => T >= (q.romance18.after || 0)).sort((a, b) => b.romance18.dates - a.romance18.dates)[0] || (r.pool || []).find(q => romanceEligible18(q) && q.expires18 >= T && T >= ((q.romance18 || {}).after || 0));
            if (q) { run(() => startDate18(q.id)); L('date ' + q.name + ' tasks ' + s.clock.tasks.filter(t => t.kind === 'romanceDate18').length); } else L('nodate pool ' + (r.pool || []).length + ' elig ' + (r.pool || []).filter(q => romanceEligible18(q)).length + ' exp ' + (r.pool || []).filter(q => q.expires18 >= T).length + ' known ' + known.length);
          }
        } catch (e) { L('rom err ' + String(e).slice(0, 100)); }
      } else if (P && G.fam && fam20(P, G, T, L)) { /* 20.12: семейный ход сделан */ if (document.querySelector('#modal').open) return; }
      else if (P && !P.cohabit && T - G.coh >= 8 && s.age >= 20) { G.coh = T; try {
          // 377: «Переехать к партнёру» — когда к себе нельзя (нет своего жилья, партнёр далеко) или в половине случаев.
          let to = false;
          if (window.__move377On && typeof toPartnerWhy377 === 'function' && !toPartnerWhy377(P)) { let w = ''; try { w = heroCohabitWhy323(P); } catch (e) {} to = !!w || Math.random() < .5; }
          if (to) { const r = toPartnerAsk377(P.id, { auto: true }); L('to partner ' + r); if (document.querySelector('#modal').open) closeModal(); }
          else { const r = requestHousehold54('cohabit', true); L('cohabit ' + r); }
        } catch (e) {} }
      else if (P && P.cohabit && !P.married && T - G.mar >= 12 && Math.random() < (G.style === 'drifter' ? .2 : .6)) { G.mar = T; try { marriageDialog(P.id); const b = [...document.querySelectorAll('#modal .options button:not([disabled])')].find(b => /Сделать предложение/.test(b.textContent)); if (b) b.click(); L('marry ' + !!b + ' ' + P.married); } catch (e) {} if (document.querySelector('#modal').open) return; }
      else if (P && (P.cohabit || P.married) && s.age <= 43 && T - G.kid >= 6 && s.people.filter(p => p.alive && /^(Ребенок|Сын|Дочь)$/.test(p.role)).length < G.kidsWant && !s.familyLife?.birth) { G.kid = T; try { fertilityMenu('natural'); const b = [...document.querySelectorAll('#modal .options button:not([disabled])')].find(b => /^(Попробовать|Начать|Попытка)/.test(b.textContent)); if (b) b.click(); L('conceive ' + !!b); } catch (e) { L('kid err ' + String(e).slice(0, 80)); } if (document.querySelector('#modal').open) return; }
    }
    // жильё: в паре или после 35 — купить, если хватает на взнос
    if (s.age >= 27 && s.age < 60 && T - G.buy >= 24 && !(s.properties || []).some(p => !p.share274) && (currentPartner() || s.age >= 35) && G.style !== 'drifter') {
      G.buy = T;
      try { const Lx = ['flat', 'house'].flatMap(k => { const m = market41('buy', k); return (m && m.listings) || []; }).sort((a, b) => a.purchase - b.purchase); const q = Lx[0];
        if (q && s.cash >= q.purchase * .25) { let ok = false; if (s.cash >= q.purchase * 1.04) ok = buyHouse41(q); else { try { ok = mortgageBuy43(q, .2, 20, true); } catch (e) { ok = 'err'; } } L('buy ' + Math.round(q.purchase) + ' ' + ok); } } catch (e) { L('buy err ' + String(e).slice(0, 80)); }
    }
    // 378: вложения (только жизни с window.__INV)
    if (window.__invest378On && window.__INV && typeof put378 === 'function' && s.age >= 25 && T - (G.inv == null ? -99 : G.inv) >= 12) {
      G.inv = T; const E = c().cost / 12;
      try {
        if (s.age < 67) {
          const x = s.cash - 12 * E; if (x > 3 * E) { put378('fund', Math.floor(x * .7)); put378('bond', Math.floor(x * .3)); L('invest ' + Math.round(x / E)); }
          if (s.job && s.age >= 30 && !(s.invest378 && s.invest378.auto)) setAuto378('fund', Math.round(E * .25));
        } else {
          if (s.invest378 && s.invest378.auto) setAuto378('fund', 0);
        }
        if (document.querySelector('#modal').open) closeModal();
      } catch (e) { L('invest err ' + String(e).slice(0, 120)); }
    }
  } catch (e) { L('player err ' + String(e && e.stack || e).slice(0, 200)); }
}

function finalStats() {
  const J = (x, n = 4000) => { try { return JSON.stringify(x).slice(0, n); } catch (e) { return String(e); } };
  const out = {};
  for (const k of ['fam340', 'div341', 'div27581', 'mir342', 'mirror342', 'prac343', 'practice343', 'money344', 'kin339', 'elder338', 'fate334', 'career337', 'remote336', 'news333', 'fert335', 'secret27585', 'poly27588', 'wed27580', 'mirror323', 'mirror324', 'auto325'])
    if (s[k] !== undefined) out[k] = J(s[k], 6000);
  // 24.12: и состояния всех систем с номером (fame443, cult437, kids452, care447, ev451, money455, work457, …) — по 2500 знаков.
  try { for (const k of Object.keys(s)) if (/\d{3}$/.test(k) && out[k] === undefined && s[k] && typeof s[k] === 'object') out[k] = J(s[k], 2500); } catch (e) {}
  // ages check
  const bad = [];
  try {
    const g = kinGraph274(s);
    for (const p of s.people) {
      if (!p.alive || typeof p.age !== 'number') continue;
      const r = kinRelation274(g, 'player', p.id);
      if (!r || r.kind !== 'blood') continue;
      const G = (r.u || 0) - (r.d || 0), diff = p.age - s.age;
      const lab = r.label || r.role;
      if (G >= 1 && diff < 13 * G) bad.push(lab + ' ' + p.name + ' ' + p.age + ' (вы ' + s.age + ')');
      else if (G <= -1 && diff > 13 * G) bad.push(lab + ' ' + p.name + ' ' + p.age + ' (вы ' + s.age + ')');
      else if (G >= 1 && diff > 58 * G) bad.push(lab + ' ' + p.name + ' ' + p.age + ' (вы ' + s.age + ') слишком стар');
      else if (G === 0 && Math.abs(diff) > 22 + 8 * (r.u || 0)) bad.push(lab + ' ' + p.name + ' ' + p.age + ' (вы ' + s.age + ')');
    }
  } catch (e) { bad.push('err ' + e); }
  out.ageBad = bad.slice(0, 40);
  // родство в целом
  try {
    const g = kinGraph274(s), cnt = {};
    for (const p of s.people) { const r = kinRelation274(g, 'player', p.id); const k = r ? (r.label || r.role) : (p.role || '?'); cnt[k] = (cnt[k] || 0) + 1; }
    out.kinCount = cnt;
  } catch (e) { out.kinCount = String(e); }
  try { const g = kinGraph274(s); out.ppl = s.people.slice(0, 200).map(p => { const r = kinRelation274(g, 'player', p.id); return [p.id, p.name, p.role, r ? (r.label || r.role) : '', p.age, p.alive ? 1 : 0, Math.round(p.bond || 0), p.country, p.city18 || '']; }); } catch (e) { out.ppl = String(e); }
  out.people = s.people.length; out.alive = s.people.filter(p => p.alive).length;
  out.debts = J((s.debts || []).map(d => ({ t: d.type, b: Math.round(d.balance || 0), m: d.monthly, n: d.name || d.label || d.lender })), 2000);
  out.bills = J(((s.bills32 || s.bills || {}).list || []).slice(0, 20), 1500);
  try { out.items = (decisionItems24() || []).map(i => (i.ref && i.ref.kind) + ':' + String(i.title || '').slice(0, 80)); } catch (e) { out.items = String(e); }
  try { const L = (s.money344 && s.money344.late) || []; const by = {}; for (const e of L) by[e.k + ':' + e.id] = (by[e.k + ':' + e.id] || 0) + 1; out.late344 = { n: L.length, by }; out.lent344 = J(s.money344 && s.money344.lent, 1500); } catch (e) {}
  try { out.saveLen = JSON.stringify(s).length; out.top = Object.entries(s).map(([k, v]) => [k, (JSON.stringify(v) || '').length]).sort((a, b) => b[1] - a[1]).slice(0, 15); } catch (e) {}
  try { out.prac = J(s.practice343, 1500); out.div = J(s.div341, 2500); out.c27581 = J(s.div27581 || null, 2000); } catch (e) {}
  try { out.cause = s.deathCause2758 || ''; out.bg = s.background; out.gender = s.gender; out.orient = s.orientation; } catch (e) {}
  try { const x = path16(); out.emp = (x.experience && x.experience.employment || []).map(e => [e.type || '', e.reason || '', String(e.title || '').slice(0, 40), e.end]); out.res = (x.residenceHistory || []).map(r => [r.country, r.city || '', r.from, r.basis || '']); out.dipl = (x.diplomas || []).map(d => d.level + ':' + d.field); out.langs = Object.keys(x.languages || {}); } catch (e) {}
  try { const d = finaleData309(); out.fin309 = d ? { titles: d.titles.map(t => t.k), facts: d.facts.map(f => f.k), all: (d.all || []).map(f => [f.k, f.score != null ? +(+f.score).toFixed(2) : null]), forks: (d.forks || []).map(f => f.kind || f.k), cause: d.cause } : null; } catch (e) { out.fin309 = 'ERR ' + e; }
  try { out.pplRoles = {}; for (const p of s.people) out.pplRoles[p.role || '?'] = (out.pplRoles[p.role || '?'] || 0) + 1; } catch (e) {}
  for (const k of ['circ347', 'vol348', 'practice343', 'money344', 'fam340', 'div341', 'mirror342', 'fate334', 'career337', 'remote336', 'elder338', 'kin339', 'news333', 'fu352', 'bg350', 'wed359', 'bday361', 'step363', 'idol', 'w353', 'ill281', 'injury315', 'country331', 'migr332', 'habits2811', 'goals296', 'thoughts2771']) { try { out['st_' + k] = s[k] ? JSON.stringify(s[k]).slice(0, 4000) : null; } catch (e) {} }
  try { out.inv378 = s.invest378 ? { h: s.invest378.h, auto: s.invest378.auto, spend: s.invest378.spend, dd: s.invest378.dd, sold: s.invest378.sold, tax: s.invest378.tax, kid: s.invest378.kid, ren: s.invest378.ren, estate: s.invest378.estate } : null; } catch (e) {}
  out.cash = Math.round(s.cash); out.cost = Math.round(c().cost); out.job = s.job && s.job.title; out.country = s.country; out.age = s.age; out.dead = !!s.dead;
  return out;
}

async function life(browser, spec) {
  const [cc, sa, seedS, gender, orient] = spec.split(':');
  const seed = +seedS || 1;
  const ctx = await browser.newContext(vp528());
  await ctx.addInitScript(([seed, flags, P2, SCR, BG350, FON]) => {
    let a = seed >>> 0; Math.random = function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    let now = 1.7e12 + seed * 9973000; Date.now = () => (now += 7);
    if (flags || true) { window.__RENT = 1; } if (flags) { if (P2) window.__P2 = 1; if (SCR) window.__SCRIPT = 1; if (SCR === 'force') window.__FORCE = 1; window.__news333Def = 'rand'; window.__auto325Def = 'some'; for (const k of ['__fate334On', '__remote336On', '__career337On', '__elder338On', '__kin339On', '__fam340On', '__div341On', '__mir342On', '__prac343On', '__money344On', '__adm345On', '__circ347On', '__vol348On', '__fu352On', '__chg351On', '__w353On', '__idol354On', '__idol367On', '__wed359On', '__bday361On', '__step363On']) window[k] = 1; if (BG350) window.__bg350On = 1; if (FON) window.__fon375On = 1; }
  }, [seed, FLAGS, process.env.P2 === '1', process.env.SCRIPT === '1' ? 1 : process.env.SCRIPT, process.env.BG350 !== '0', process.env.FON375 === '1']);
  // 514: ALLON=1 — включить все флаги систем window.__…On, что есть в файлах игры (кроме обучения 403 и интерфейса 453): так стенд видит «Историю», как в игре без webdriver.
  if (process.env.ALLON === '1') { const fl = new Set(); for (const f of fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').match(/src="[^"?]+\.js/g) || []) { try { for (const m of fs.readFileSync(path.join(ROOT, f.slice(5)), 'utf8').match(/window\.__[a-zA-Z0-9]+On\b/g) || []) fl.add(m.slice(7)); } catch (e) {} } fl.delete('__learn403On'); fl.delete('__ui453On'); for (const k of (process.env.OFF || '').split(',').filter(Boolean)) fl.delete(k); /* 578: OFF=__fix578On — «было» с теми же флагами без системы */ const L = [...fl]; await ctx.addInitScript(L => { for (const k of L) window[k] = 1; }, L); }
  // 424: ALL424=1 — включить все системы, выключенные под webdriver (до 420 включительно), кроме обучения 403.
  if (process.env.ALL424 === '1') await ctx.addInitScript(() => { for (const k of ['__abroad402On','__auto386On','__char382On','__divorce3971On','__fix388On','__fix394On','__fix408On','__fix413On','__fix415On','__fix416On','__fix417On','__fix419On','__fix420On','__fix424On','__fon381On','__gift401On','__invest378On','__money411On','__move377On','__nk390On','__ofw410On','__plans385On','__plans412On','__turn379On','__view383On']) window[k] = 1; });
  // 24.12: ALL457=1 — ещё все системы 421–457, выключенные под webdriver (кроме обучения 403 и экрана 453).
  if (process.env.ALL457 === '1') await ctx.addInitScript(() => { for (const k of ['__abroad402On','__auto386On','__char382On','__divorce3971On','__fix388On','__fix394On','__fix408On','__fix413On','__fix415On','__fix416On','__fix417On','__fix419On','__fix420On','__fix424On','__fon381On','__gift401On','__invest378On','__money411On','__move377On','__nk390On','__ofw410On','__plans385On','__plans412On','__turn379On','__view383On','__fix421On','__fix422On','__fix425On','__fix427On','__fix428On','__fix429On','__fix430On','__fix431On','__fix432On','__fix434On','__fix435On','__cult437On','__fix438On','__fork439On','__prof440On','__prof441On','__fix442On','__fame443On','__fame444On','__views445On','__custody446On','__care447On','__idol448On','__ev449On','__ev450On','__ev451On','__kids452On','__money455On','__study456On','__work457On']) window[k] = 1; });
  if (process.env.R568 === '1') await ctx.addInitScript(() => { window.__R568 = 1; });
  if (process.env.MOVE377 === '1') await ctx.addInitScript(() => { window.__move377On = 1; });
  if (process.env.FON381 === '1') await ctx.addInitScript(() => { window.__fon381On = 1; });
  if (process.env.FAM === '1') await ctx.addInitScript(p => { window.__FAM = p; }, +(process.env.FAMP || .6));
  if (process.env.TURN379 === '1') await ctx.addInitScript(() => { window.__turn379On = 1; });
  // 482: COUPLE482=1 — «Самостоятельная пара» (window.__couple482On; живёт на 385 — с ним и __plans385On).
  if (process.env.COUPLE482 === '1') await ctx.addInitScript(() => { window.__couple482On = 1; window.__plans385On = 1; });
  if (PASSIVE) await ctx.addInitScript(() => { window.__PASSIVE = 1; for (const k of ['__move377On', '__invest378On', '__turn379On', '__fon375On']) window[k] = 1; });
  if (process.env.CHAR382 === '1') await ctx.addInitScript(() => { window.__char382On = 1; window.__trace382 = []; });
  if (process.env.PLANS385 === '1' || process.env.AUTO385) await ctx.addInitScript(([on, l]) => { if (on) window.__plans385On = 1; if (l) window.__auto325Lvl = l; }, [process.env.PLANS385 === '1', process.env.AUTO385 || '']);
  // 501: ECO501=1 — «Экология и контраст стран» (window.__eco501On); к имени файла — _eco.
  if (process.env.ECO501 === '1') await ctx.addInitScript(() => { window.__eco501On = 1; });
  // 484: MOVE484=1 — свой план переезда (и решение 382 на оффер с переездом) на «заметно»; итог — mv484 в JSON.
  if (process.env.MOVE484 === '1') await ctx.addInitScript(() => { for (const k of ['__move484On', '__abroad402On', '__char382On', '__plans385On', '__plans412On']) window[k] = 1; window.__auto325Lvl = 'much'; window.__trace484 = []; });
  if (process.env.INVEST378 === '1') await ctx.addInitScript(sd => { window.__invest378On = 1; if (sd % 2 === 0) window.__INV = 1; }, seed);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.fulfill({ status: 200, body: '', headers: { 'content-type': 'text/plain' } });
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (/\.(webp|png|jpg|svg)$/.test(rel)) return r.fulfill({ status: 200, body: '', headers: { 'content-type': 'text/plain' } });
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage(), perr = [], cerr = [], warns = [];
  pg.on('pageerror', e => perr.push({ m: String((e && e.stack) || e).slice(0, 1200) }));
  pg.on('console', m => { const t = m.text(); if (m.type() === 'error' && !/ERR_FAILED|favicon|404/.test(t)) cerr.push(t.slice(0, 400)); if (m.type() === 'warning' && warns.length < 200) warns.push(t.slice(0, 300)); });
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  const sets = [['startAge', sa], ['country', cc]]; if (gender) sets.push(['gender', gender]); if (orient) sets.push(['orientation', orient]);
  await pg.evaluate(sets => { for (const [k, v] of sets) { const e = document.getElementById(k); if (e) { e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); } } }, sets);
  await pg.evaluate(() => [...document.querySelectorAll('button')].find(b => /Родиться/.test(b.textContent)).click());
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock");
  await pg.evaluate(() => { try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {} });
  await pg.evaluate(HARNESS);
  await pg.evaluate(tracker);
  if (process.env.PROBE === '1' || process.env.PROBE === '3') await pg.evaluate('window.probe = ' + probe.toString());
  if (process.env.PROBE === '3') { await pg.evaluate('window.fam20 = ' + fam20.toString()); await pg.evaluate('window.dates20 = ' + dates20.toString()); await pg.evaluate('window.player = ' + player.toString()); }
  // включить ход (как игрок)
  await pg.evaluate(() => { try { if (!s.clock.running) toggleClock(); } catch (e) {} });
  const start = await pg.evaluate(() => ({ name: s.name + ' ' + s.surname, cc: s.country, g: s.gender, or: s.orientation, bg: s.background, age: s.age, y: s.year }));
  console.log('START', spec, JSON.stringify(start));
  const t0 = Date.now(); let st = { age: 0, dead: false }, lastTicks = -1, same = 0, forced = false;
  const issues = []; const stuckT = [];
  for (let k = 0; k < 40000; k++) {
    if (!PASSIVE && (process.env.PROBE === '1' || process.env.PROBE === '3')) await pg.evaluate(() => { try { probe(); } catch (e) {} });
    if (!PASSIVE && process.env.PROBE === '3') await pg.evaluate(() => { try { player(); } catch (e) {} });
    if (process.env.GOAL385 === '1') await pg.evaluate(() => { try { if (s && !s.dead && s.age >= 16 && typeof setGoal296 === 'function') { const G = goals296(), act = (G.list || []).filter(g => g.status === 'active').map(g => g.kind); const P = currentPartner(); const want = [['work', 'work', {}], ['business', 'business', {}], ['home', 'home', {}], ...(P && !P.cohabit ? [['together:' + P.id, 'together', { pid: P.id }]] : [])].filter(w => !act.includes(w[1])); const w = want[(s.clock.ticks * 7 + s.age) % Math.max(1, want.length)]; if (w && act.length < 3 && s.clock.ticks % 6 === 0) setGoal296(w[0], w[1], w[2]); } } catch (e) {} });
    st = await pg.evaluate(`__H.run(${+(process.env.STEPS||6)},${ACT})`);
    const d = await pg.evaluate(() => { __SV.collect(); return { iss: __H.dump().issues, ticks: s.clock.ticks, pend: s.pending.map(q => q.type).join(','), modal: document.querySelector('#modal').open ? document.querySelector('#modal h2, #modal .title, #modal')?.textContent.slice(0, 80) : '' }; });
    for (const x of d.iss) if (issues.length < 400) issues.push(x);
    if (d.ticks === lastTicks) { same++; if (same === 15) { stuckT.push({ age: st.age, pend: d.pend, modal: d.modal }); console.log('NO-TICK', st.age, d.pend, d.modal); } if (same > 60) { console.log('ABORT no ticks'); break; } } else { same = 0; lastTicks = d.ticks; }
    if (st.dead) break;
    if (st.age >= MAX && !forced) { forced = true; await pg.evaluate(() => { window.__forced = s.age; deathChance258 = () => 1; }); }
    if (st.age >= MAX + 3) break;
    if (Date.now() - t0 > TLIM) { console.log('TIMEOUT at', st.age); break; }
    if (k % 50 === 0) console.log('  ..', spec, 'age', st.age, Math.round((Date.now() - t0) / 1000) + 's', 'issues', issues.length, 'perr', perr.length);
  }
  await pg.evaluate(() => __SV.collect());
  const res = await pg.evaluate(() => ({ qdup: __SV.qdup || 0, rej: __SV.rej, itemAge: __SV.itemAge, q: __SV.q, qAge: __SV.qAge, itemsK: __SV.items, jobs: __SV.jobs, nw: __SV.nw, places: __SV.places, logs: __SV.logs, snaps: __SV.snaps, big: __SV.big, stuck: __SV.stuck, stuckN: __SV.stuckN, bal: __SV.bal || null, fc: __SV.fc || null, balErr: __SV.balErr || '', fcErr: __SV.fcErr || '',  forced: window.__forced || null, probe: window.__PR || null, player: window.__G || null, char382: (() => { try { return { st: s.char382 || null, err: window.__err382 || '', tr: (window.__trace382 || []).slice(0, 300) }; } catch (e) { return null; } })(), pl: window.__PL || null, finale: (() => { try { return s.dead ? finaleText309() : ''; } catch (e) { return 'ERR ' + e.stack; } })() }));
  const pl385 = await pg.evaluate(() => { try { return JSON.parse(JSON.stringify({ p: s.plans385 || null, goals: s.goals296 ? { list: (s.goals296.list || []).map(g => g.kind), closed: (s.goals296.closed || []).map(g => g.kind + ':' + g.status), st: s.goals296.st, pats: Object.keys(s.goals296.pats || {}) } : null, owned: typeof ownedEnterprises168 === 'function' ? ownedEnterprises168().length : 0, cash: s.cash, age: s.age })); } catch (e) { return { err: String(e) }; } });
  const mv484 = await pg.evaluate(() => { try { const x = s.path16 || {}; return { hist: s.move484?.hist || [], res: (x.residenceHistory || []).map(r => r.country + ':' + r.city + '@' + r.from), offers402: (x.jobApplications || []).filter(a => a && a.vacancy && a.vacancy.abroad402).map(a => a.status), trace: window.__trace484 || null, far: (x.jobApplications || []).filter(a => a && a.vacancy && (a.vacancy.country !== s.country || a.vacancy.city !== residenceCity())).map(a => a.status + ':' + a.vacancy.format) }; } catch (e) { return null; } });
  const fin = await pg.evaluate(finalStats);
  // 568: SAVE568=1 — сохранение жизни (JSON.stringify(s)) рядом с итогом, сжатое.
  if (process.env.SAVE568 === '1') { try { const raw = await pg.evaluate(() => JSON.stringify(s)); fs.writeFileSync(path.join(OUTD, spec.replace(/:/g, '_') + (PASSIVE ? '_pas' : '') + '.save.json.gz'), require('zlib').gzipSync(raw)); } catch (e) { console.log('SAVE568 fail', String(e).slice(0, 200)); } }
  await ctx.close();
  const out = { spec, start, end: st, secs: Math.round((Date.now() - t0) / 1000), perr: perr.slice(0, 60), perrN: perr.length, cerr: cerr.slice(0, 60), cerrN: cerr.length, warns, issues, stuckT, ...res, fin, pl385, mv484 };
  fs.writeFileSync(path.join(OUTD, spec.replace(/:/g, '_') + (FLAGS ? '' : '_noflags') + (process.env.PROBE === '1' ? '_probe' : process.env.PROBE === '3' ? '_live' : '') + (process.env.P2 === '1' ? '2' : '') + (process.env.BG350 === '0' ? '_bg0' : '') + (process.env.FON375 === '1' ? '_fon' : '') + (process.env.PLANS385 === '1' ? '_pl' : '') + (process.env.MOVE377 === '1' ? '_mv' : '') + (process.env.INVEST378 === '1' ? '_inv' : '') + (process.env.MOVE484 === '1' ? '_m484' : '') + (process.env.TURN379 === '1' ? '_turn' : '') + (process.env.FAM === '1' ? '_fam' : '') + (PASSIVE ? '_pas' : '') + (process.env.COUPLE482 === '1' ? '_c482' : '') + (process.env.CHAR382 === '1' ? '_ch' : '') + (process.env.FON381 === '1' ? '_f381' : '') + (process.env.ECO501 === '1' ? '_eco' : '') + (process.env.SCRIPT ? 's' + process.env.SCRIPT : '') + '.json'), JSON.stringify(out));
  console.log('END', spec, JSON.stringify(st), out.secs + 's', 'perr', perr.length, 'cerr', cerr.length, 'issues', issues.length, 'logs', res.logs.length, 'stuckN', res.stuckN);
}

(async () => {
  const browser = await chromium.launch({ args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  for (const sp of SPECS) { try { await life(browser, sp); } catch (e) { console.log('FATAL', sp, String(e && e.stack || e).slice(0, 800)); } }
  await browser.close();
})();
