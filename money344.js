'use strict';
// 344 «Деньги: долги и богатство» (бэклог Д26; план — docs/plans/money/plan-344.md, числа и слова — money344-data.js).
// 1. Кредитная история — одна чистая credit344(cc) по тому, что игра хранит: неоплаченные счета (history32 «added»),
//    неполные платежи рассрочки (repayment35.history), просрочки кредитов, ипотеки и займов — свой журнал s.money344.late,
//    который пишет только месяц (обёртка settleDebtService40 сравнивает d.missed до и после); старое сохранение — пропуски,
//    которые уже лежат в d.missed, датой за oldAgo месяцев до первого месяца с 344. Вес просрочки уходит вдвое за half,
//    через keep месяцев забывается; сейчас — ограничение новых кредитов (s.creditBlockedUntil) и висящий счёт без графика.
//    Последствия: потребительский кредит и кредит за машину — ставка выше (были просрочки) или отказ (плохая), ипотека — так
//    же через ту же ставку mortgageRates43 на время расчёта (её же берёт mortgageBuy43), аренда в странах, где смотрят отчёт,
//    — залог больше на месяц (houseMoveQuote41 = то, что спишет rentHouse41). В другой стране своей истории нет.
// 2. Деньги в долг — одна проверка с двух сторон loanWhy344(from, to, amount): просить можно при доверии от trust и без
//    открытого долга между вами; давать — если сверх запаса на reserve месяцев своих расходов хватает суммы; родитель или
//    хозяин жилья, у которого живёте, и партнёр под одной крышей — «деньги общие». Вы просите у близкого (три суммы,
//    «согласится около N%» — бросок h2752 = исход), возврат по графику (долг type 'friend' с sched344: платёж — в окне лимита
//    «Долги» financeBase40.serviceLoans40, debtDue40, debtStep27514 — прогноз = факт). Близкий просит у вас — пункт
//    «Ожидают ответа» loan344 (одолжить, половину, подарить, отказать); план возврата ставится при выдаче — готовность (h2752)
//    и модель его кошелька; денег из ниоткуда нет: кошелёк знает о долге (обёртка wallet308), в конце хода человек
//    откладывает min(план, кошелёк) — это и приходит (строка «Возвращает долг · Имя», monthlyBudget, месяц — одно число).
// 3. Деньги и настроение — к базе настроения 275.45 (moodBase27545): запас и заработок по логарифму, просрочки и тяжёлые
//    платежи, недоступный привычный уровень жизни (282). 281.1 — разовые радости от прибавки и покупок, здесь — уровень.
// 4. Мелочь прогноза: налог за год в месяц дня рождения — и в monthlyBudget (как в прогнозе 27514).
// Случайные числа игры не тратятся (h2752; rel — под calm282); отрисовка и окна не пишут; старое сохранение — первый месяц
// снимок; продолжение 274 s.money344 не переносит. Под navigator.webdriver без window.__money344On всё выключено.

const B344 = {};
for (const k of ['settleDebtService40', 'debtDue40', 'debtStep27514', 'extendDebt', 'friendLoanMenu', 'bankMenu', 'canBank', 'bankDetails',
 'vehicleRate56', 'purchaseWhy56', 'mortgageQuote43', 'houseMoveQuote41', 'lines27514', 'monthlyBudget', 'monthlyFinance', 'moodBase27545',
 'autonomousMonth', 'transformLife274', 'decisionItems24', 'decisionRecord24', 'decisionActive24', 'openDecision24', 'dismissKind59',
 'topic270', 'financeBuild2734', 'financeOpts2734', 'actionCatalog24'])
 B344[k] = typeof window[k] === 'function' ? window[k] : null;
const C344 = money344Cfg, T344 = money344T;

// ---------- Общее ----------
function on344() { try { return !(typeof navigator !== 'undefined' && navigator.webdriver) || !!window.__money344On; } catch (e) { return true; } }
function t344() { return s?.clock?.ticks ?? 0; }
function h344(k) { return typeof h2752 === 'function' ? h2752('344|' + k) : .5; }
function fin344(v, d = 0) { v = Number(v); return Number.isFinite(v) ? v : d; }
function cl344(x, a, b) { return Math.max(a, Math.min(b, x)); }
function money344(v) { return typeof money === 'function' ? money(v) : String(Math.round(v)); }
function pct344(p) { return Math.round(cl344(fin344(p), 0, 1) * 100); }
function when344(t) { try { return typeof month273 === 'function' ? month273(t, monthOf273) : String(t); } catch (e) { return ''; } }
function given344(p) { if (!p) return ''; let n = ''; try { n = typeof given27536 === 'function' ? given27536(p) : ''; } catch (e) { n = ''; } return n || String(p.name || '').split(' ')[0] || ''; }
function pick344(list, k) { return Array.isArray(list) ? list[Math.floor(h344(k) * list.length) % list.length] : list; }
// {N} — человек (личное имя), {м|ж} — по нему, [м|ж] — по герою.
function fill344(text, o = {}) {
 const N = o.N && typeof o.N === 'object' ? o.N : null, g = N?.gender === 'f';
 const tok = { ...o, N: N ? given344(N) : (o.N ?? '') };
 return String(text ?? '')
  .replace(/\[([^\[\]|]*)\|([^\[\]|]*)\]/g, (_, m, f) => s?.gender === 'f' ? f : m)
  .replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (_, m, f) => g ? f : m)
  .replace(/\{([A-Z])\}/g, (m, k) => tok[k] == null || typeof tok[k] === 'object' ? m : String(tok[k]));
}
function calm344(fn) { return typeof calm282 === 'function' ? calm282(fn) : fn(); }
function rel344(p, d, cause) {
 try {
  if (!p || p.alive === false || typeof rel !== 'function') return;
  const go = () => rel(p, d);
  calm344(() => cause && typeof withCause27547 === 'function' ? withCause27547(cause, go, this, []) : go());
 } catch (e) { console.error(e); }
}
function rec344(pair, o = {}, imp = false) {
 const head = s.log?.[0], title = fill344(pair[0], o), text = fill344(pair[1], o);
 try { if (imp) log(title, text, 'Деньги', true); else log(title, text, 'Деньги'); } catch (e) { console.error(e); }
 return !!s.log?.length && s.log[0] !== head && s.log[0].title === title;
}
function person344(id) { return (s?.people || []).find(p => p && p.id === id) || null; }
function fx344(from, to) { try { const v = fxRate86(from, to || s.country); return Number.isFinite(v) && v > 0 ? v : 1; } catch (e) { return 1; } }
// Две значащие цифры — сумма на кнопке круглая.
function nice344(x) { x = Math.max(0, fin344(x)); if (x < 100) return Math.max(1, Math.round(x)); const e = Math.pow(10, Math.floor(Math.log10(x)) - 1); return Math.round(x / e) * e; }
function rd344() { return s?.money344 || null; }
function st344() {
 const st = s.money344 ??= { v: 1, init: null, late: [], lent: [], req: null, ask: {}, lastAsk: -999, asked: {}, lv: null, lm: -1, mt: -1 };
 st.late ??= []; st.lent ??= []; st.ask ??= {}; st.asked ??= {};
 return st;
}
function adult344() { return !!s && !s.dead && s.age >= 18 && !!s.clock; }

// ======================= 1. Кредитная история =======================
// Просрочки страны cc (события {t, w, k}). Только чтение.
function events344(cc) {
 const C = C344.credit, T = t344(), out = [], st = rd344();
 cc = cc || s.country;
 for (const e of st?.late || []) if (e.cc === cc && e.k !== 'friend') out.push({ t: e.t, w: C.w.bank, k: e.k });
 // До первого месяца с 344 (старое сохранение): пропуски кредитов, которые уже лежат в d.missed (кроме тех, что журнал
 // уже записал в этом месяце), — тем же снимком, что запишет месяц (old344).
 if (st?.init == null) for (const e of old344(T)) if (e.cc === cc) out.push({ t: e.t, w: C.w.bank, k: 'bank' });
 for (const d of s.debts || []) {
  if (d.type !== 'bill32' || d.country !== cc) continue;
  // Неоплаченный счёт быта (жильё, бытовые, содержание) — просрочка; рассрочки, выбранные вами или назначенные решением
  // (ремонт 331, развод 341, иск 334, аванс 327, долг дела 312, лечение 284), — график, а не просрочка: у них считаются
  // только неполные платежи по графику.
  if (C.billKinds.includes(d.billKind32)) for (const h of d.history32 || []) if (fin344(h.added) > .01) out.push({ t: h.tick, w: C.w.bill, k: 'bill' });
  for (const h of [...(d.repayment35?.history || []), ...(typeof late578 === 'function' ? late578(d) : [])] /* 578: и пропуски графика, который сменило взыскание */) if (h.key && Number.isFinite(h.due) && fin344(h.paid) + .01 < h.due) out.push({ t: h.tick, w: C.w.bill, k: 'plan' });
 }
 return out.filter(e => Number.isFinite(e.t) && T - e.t >= 0 && T - e.t <= C.keep);
}
// Пропуски кредитов из старого сохранения: d.missed минус то, что журнал уже записал по этому долгу; дата — за oldAgo мес.
// до первого месяца, но не позже конца кредита (started + term): у давно закрытого кредита пропуски — в его сроке.
function old344(T) {
 const C = C344.credit, st = rd344(), out = [];
 for (const d of s.debts || []) {
  if (d.type !== 'bank' || !(d.missed > 0)) continue;
  const had = (st?.late || []).filter(e => e.id === d.id).length, n = Math.min(Math.max(0, d.missed - had), C.oldMax);
  const end = Number.isFinite(d.started) && Number.isFinite(d.term) ? d.started + d.term : Infinity;
  const at = Math.min(T - C.oldAgo, end);
  for (let i = 0; i < n; i++) out.push({ t: at, k: 'bank', cc: d.country || s.country, id: d.id, old: 1 });
 }
 return out;
}
function decayPts344(ev, at) { const C = C344.credit; return ev.reduce((n, e) => at - e.t > C.keep ? n : n + e.w * Math.pow(.5, Math.max(0, at - e.t) / C.half), 0); }
function overdueNow344(cc) {
 const T = t344(), C = C344.credit;
 return (s.debts || []).some(d => d.type === 'bill32' && d.country === cc && d.balance > .01 && (d.repayment35?.status !== 'active' || d.repayment35.c578 != null /* 578 */) &&
  T - fin344(d.history32?.find(h => fin344(h.added) > .01)?.tick ?? d.started, T) >= C.overdueAfter);
}
function credit344(cc) {
 if (!s) return { level: 'none', pts: 0, n: 0 };
 cc = cc || s.country;
 const C = C344.credit, T = t344(), ev = events344(cc);
 let pts = decayPts344(ev, T);
 const blocked = cc === s.country && fin344(s.creditBlockedUntil) > T, overdue = overdueNow344(cc);
 if (blocked) pts += C.blocked;
 if (overdue) pts += C.overdue;
 const closed = (s.debts || []).filter(d => d.type === 'bank' && d.country === cc && d.balance <= .01 && !(d.missed > 0) && fin344(d.paid) > 0).length;
 pts += Math.max(C.goodMax, closed * C.good);
 const hist = ev.length > 0 || closed > 0 || (s.debts || []).some(d => (d.type === 'bank' || d.type === 'bill32' && d.repayment35) && d.country === cc && T - fin344(d.started, T) >= C.minHist);
 const level = pts >= C.bad ? 'bad' : pts >= C.some ? 'some' : hist ? 'good' : 'none';
 // Когда выправится (без новых просрочек): первый месяц, где затухший вес ниже порога уровня.
 let heal = null;
 if (level === 'bad' || level === 'some') {
  const lim = level === 'bad' ? C.bad : C.some, base = Math.max(C.goodMax, closed * C.good);
  for (let k = 1; k <= C.keep; k++) if (decayPts344(ev, T + k) + base < lim) { heal = T + k; break; }
  if (blocked) heal = Math.max(heal ?? 0, s.creditBlockedUntil);
  if (overdue) heal = null;
 }
 const last = ev.reduce((m, e) => Math.max(m, e.t), -Infinity);
 return { level, pts: Math.round(pts * 100) / 100, n: ev.length, last: Number.isFinite(last) ? last : null, heal, blocked, overdue, cc };
}
function level344(cc) { return on344() ? credit344(cc).level : 'none'; }
function prem344(cc) { return fin344(money344Country[cc]?.prem, 1); }
function bankAdd344(cc) { return level344(cc) === 'some' ? C344.rate.some * prem344(cc) : 0; }
function mortAdd344(cc) { return level344(cc) === 'some' ? C344.rate.mort * prem344(cc) : 0; }
function rentExtra344(cc) { return on344() && money344Country[cc]?.rent && credit344(cc).level === 'bad' ? C344.rent.extra : 0; }
function pp344(x) { return (Math.round(x * 1000) / 10).toLocaleString('ru-RU') + ' п. п.'; }

// Потребительский кредит: та же таблица ставок, что bankMenu, плюс надбавка за историю.
const bankRates344 = { nl: .09, rs: .14, ru: .18, us: .16, br: .2, jp: .08, fr: .08, es: .1, de: .07, uk: .11, ca: .1, kr: .09, cn: .1, mx: .19,
 nz:.11 /* 571: копия uk, C */
};
if (B344.bankMenu) bankMenu = function (...a) {
 if (!on344() || !s) return B344.bankMenu.apply(this, a);
 const lv = credit344(s.country).level, add = bankAdd344(s.country), rate = (typeof loanRate349 === 'function' ? loanRate349(s.country, 'cons') : (bankRates344[s.country] ?? .12)) + add; // 349: ставка по стране и году
 const note = lv === 'bad' ? ' ' + T344.bank.bad + '.' : add > 0 ? ' ' + fill344(T344.bank.some, { X: pp344(add) }) + '.' : '';
 show('Выбрать кредит', 'Фиксированный платеж. Для одобрения нужен доход и запас после обязательных расходов. После трех пропусков новые кредиты временно недоступны.' + note,
  [.1, .25, .5].flatMap(part => [12, 24].map(months => {
   const amount = Math.round(c().cost * part), payment = installment(amount, rate, months);
   return { label: money(amount) + ' на ' + months + ' мес.', hint: `${typeof pct349 === 'function' ? pct349(rate) : Math.round(rate * 100)}% · платеж ${money(payment)} · всего ${money(payment * months)} · переплата ${money(payment * months - amount)}`, fn: () => bankDetails(amount, rate, months) };
  })));
};
if (B344.canBank) canBank = function (...a) {
 const ok = B344.canBank.apply(this, a);
 try { if (ok && on344() && credit344(s.country).level === 'bad') return false; } catch (e) { console.error(e); }
 return ok;
};
if (B344.bankDetails) bankDetails = function (...a) {
 if (!on344() || !s || credit344(s.country).level !== 'bad') return B344.bankDetails.apply(this, a);
 const old = show; let done = false;
 show = function (t, text, ...r) { if (done) return old.call(this, t, text, ...r); done = true; show = old; return old.call(this, t, String(text || '') + ' ' + T344.bank.bad + '.', ...r); };
 try { return B344.bankDetails.apply(this, a); } finally { if (!done) show = old; }
};
// Кредит за машину: ставка и отказ — по той же истории (buyVehicle56 берёт ту же vehicleRate56).
if (B344.vehicleRate56) vehicleRate56 = function (...a) {
 const r = B344.vehicleRate56.apply(this, a);
 try { return on344() && s ? r + bankAdd344(s.country) : r; } catch (e) { console.error(e); return r; }
};
if (B344.purchaseWhy56) purchaseWhy56 = function (q, credit, ...a) {
 const why = B344.purchaseWhy56.call(this, q, credit, ...a);
 try { if (credit && Array.isArray(why) && on344() && s && credit344(s.country).level === 'bad') why.push(T344.bank.bad); } catch (e) { console.error(e); }
 return why;
};
// Ипотека: надбавка — через ставку страны на время расчёта (её же возьмёт mortgageBuy43 из котировки), плохая — отказ.
let mortDepth344 = 0;
if (B344.mortgageQuote43) mortgageQuote43 = function (q, ...a) {
 // Вложенный вызов (fixes2759 с одним аргументом идёт через mortgageBest2759 сюда же) — надбавка уже в ставке.
 if (mortDepth344 || !on344() || !s || !q || typeof mortgageRates43 === 'undefined') return B344.mortgageQuote43.call(this, q, ...a);
 const cc = q.country || s.country, add = mortAdd344(cc), had = Object.prototype.hasOwnProperty.call(mortgageRates43, cc), old = mortgageRates43[cc];
 if (add > 0) mortgageRates43[cc] = (old ?? .06) + add;
 let x;
 mortDepth344++;
 try { x = B344.mortgageQuote43.call(this, q, ...a); } finally { mortDepth344--; if (add > 0) { if (had) mortgageRates43[cc] = old; else delete mortgageRates43[cc]; } }
 try {
  if (x && Array.isArray(x.reasons) && credit344(cc).level === 'bad') {
   x.reasons.push(T344.mortBad);
   if (Array.isArray(x.details2759)) x.details2759.push({ text: T344.mortBad, short: T344.levels.bad + ' кредитная история' });
  }
  if (x && add > 0) x.credit344 = add;
 } catch (e) { console.error(e); }
 return x;
};
// Аренда: залог больше, если арендодатель смотрит отчёт и история плохая.
if (B344.houseMoveQuote41) houseMoveQuote41 = function (q, ...a) {
 const x = B344.houseMoveQuote41.call(this, q, ...a);
 try {
  const k = x && q ? rentExtra344(q.country || s.country) : 0;
  if (k > 0 && Number.isFinite(x.deposit)) { x.deposit += fin344(q.rent) * k; x.needed = Math.max(0, fin344(x.moving) + x.deposit - fin344(x.refund)); x.credit344 = fin344(q.rent) * k; }
 } catch (e) { console.error(e); }
 return x;
};

// ---------- журнал просрочек: месяц ----------
// Долги с графиком 344 прежний serviceLoans40 не трогает (срок «бесконечный» на время вызова), их месяц — свой.
function sched344(d) { return !!(d && d.sched344 && d.type === 'friend'); }
function schedDue344(d, tick) {
 const g = d.sched344;
 if (!g || d.balance <= .01 || d.started === tick || tick < fin344(g.next, Infinity)) return 0;
 return Math.min(fin344(g.pay), d.balance);
}
if (B344.settleDebtService40) settleDebtService40 = function (limit, ...a) {
 if (!s?.clock) return B344.settleDebtService40.call(this, limit, ...a);
 const T = t344(), f = typeof finance40 === 'function' ? finance40() : null, fresh = !f || fin344(f.lastDebt, -1) < T;
 const all = typeof activeDebts === 'function' ? activeDebts() : [], before = new Map(all.map(d => [d, d.missed || 0]));
 const sch = all.filter(sched344), dues = sch.map(d => d.due);
 sch.forEach(d => { d.due = Infinity; });
 let out;
 try { out = B344.settleDebtService40.call(this, limit, ...a); } finally { sch.forEach((d, i) => { d.due = dues[i]; }); }
 if (!fresh) return out;
 // Просрочки кредитов, ипотеки и займов — в журнал (пишет только месяц).
 try {
  if (on344() && adult344()) {
   const st = st344();
   for (const [d, m0] of before) if ((d.missed || 0) > m0 && d.type !== 'bill32')
    for (let i = m0; i < d.missed; i++) st.late.push({ t: T, k: d.type === 'friend' ? 'friend' : 'bank', cc: d.country || s.country, id: d.id, ...(d.personId ? { pid: d.personId } : {}) });
   if (st.late.length > 200) st.late = st.late.slice(-200);
  }
 } catch (e) { console.error(e); }
 return out;
};
// Платёж графика 344 — внутри того же окна лимита «Долги», что прежние кредиты (financeBase40.serviceLoans40 зовётся из
// settleDebtService40 при выставленном debtAllowance40): лимит не тратится дважды, платёж попадает в s.clock.spent.
function serviceSched344() {
 const T = t344();
 for (const d of (typeof activeDebts === 'function' ? activeDebts() : []).filter(sched344)) {
  const due = schedDue344(d, T) * debtRatio(d);
  if (!(due > 0)) continue;
  const paid = fin344(payDebt(d, due, 'scheduled344'));
  if (Number.isFinite(s.clock.receiptFinance)) s.clock.receiptFinance -= paid;
  d.sched344.next = T + 1;
  if (paid + .01 < due) {
   d.missed = (d.missed || 0) + 1;
   const p = person344(d.personId);
   if (p && p.alive !== false) rel344(p, { trust: C344.loan.heroLate.trust, strain: C344.loan.heroLate.strain }, 'money');
   if (on344() && [1, 3, 6].includes(d.missed) && p) rec344(T344.rec.heroLate, { N: p, S: money344(due - paid) });
  }
 }
}
if (typeof financeBase40 === 'object' && financeBase40 && typeof financeBase40.serviceLoans40 === 'function') {
 const b = financeBase40.serviceLoans40;
 financeBase40.serviceLoans40 = function (...a) { const out = b.apply(this, a); try { serviceSched344(); } catch (e) { console.error(e); } return out; };
}
if (B344.debtDue40) debtDue40 = function (d, ...a) {
 if (!sched344(d)) return B344.debtDue40.call(this, d, ...a);
 return schedDue344(d, t344()) * debtRatio(d);
};
if (B344.debtStep27514) debtStep27514 = function (d, st, tick, end, ...a) {
 if (!sched344(d)) return B344.debtStep27514.call(this, d, st, tick, end, ...a);
 if (st.n344 == null) st.n344 = fin344(d.sched344.next, Infinity);
 if (st.bal <= .01 || d.started === tick || tick < st.n344) return 0;
 const pay = Math.min(fin344(d.sched344.pay), st.bal);
 st.bal -= pay; st.n344 = tick + 1;
 return pay;
};
// «Попросить отсрочку» по долгу с графиком: следующий платёж — через три месяца (доверие от 55, один раз).
if (B344.extendDebt) extendDebt = function (id, ...a) {
 const d = (s?.debts || []).find(d => d.id === id);
 if (!sched344(d)) return B344.extendDebt.call(this, id, ...a);
 if (d.extended || !d.balance) return;
 const p = typeof living === 'function' ? living(d.personId) : person344(d.personId);
 d.extended = true;
 if (!p || p.inner.trust < 55) { log('Отсрочка не согласована', `${p?.name || 'Кредитор'} рассчитывает на прежний срок. Договоренность остаётся в силе.`, 'Заем'); return; }
 d.sched344.next = Math.max(fin344(d.sched344.next), t344() + 1) + 3; d.due = fin344(d.due) + 3;
 rel344(p, { strain: 3 });
 log('Ещё три месяца', `${p.name} соглашается подождать. Платежи начнутся снова ${when344(d.sched344.next)}; долг не исчез.`, 'Заем');
};

// ======================= 2. Деньги в долг =======================
function needHero344() { return Math.max(1, fin344(c()?.cost) / 12); }
function needOf344(p) { try { const N = income308(p).N; return Math.max(1e-9, fin344(N)) * fx344(p.country); } catch (e) { return needHero344(); } }
function freeOf344(side) {
 if (side === 'player') return fin344(typeof expenseAvailable231 === 'function' ? expenseAvailable231() : s.cash) - C344.loan.reserve * needHero344();
 return (typeof parentAvailable17 === 'function' ? parentAvailable17(side) : 0) - C344.loan.reserve * needOf344(side);
}
// Живёте вместе (партнёр под одной крышей, родители, у которых живёте) — деньги общие, в долг не просят.
function together344(p) {
 try {
  const h = s.housing;
  // Живёте у родителей — тот, у кого живёте (и второй родитель под той же крышей); родители, которые живут отдельно, — нет.
  if (h?.active !== false && h?.mode === 'parents' && (h.occupant === p.id || typeof homeWith303 === 'function' && homeWith303(p))) return true;
  if (h?.mode === 'host' && h.occupant === p.id) return true;
  const P = typeof currentPartner === 'function' ? currentPartner() : null;
  if (P && P.id === p.id && (P.cohabit || typeof livesWith75 === 'function' && livesWith75(P))) return true;
 } catch (e) { }
 return false;
}
function openBetween344(p) {
 return (s.debts || []).some(d => d.personId === p.id && d.balance > .01) || (rd344()?.lent || []).some(l => l.pid === p.id && l.st === 'open');
}
// Одна проверка обеих сторон: from — кто даёт ('player' или человек), to — кто просит.
function loanWhy344(from, to, amount) {
 const p = from === 'player' ? to : from, T = t344(), W = T344.why;
 if (!p || p === 'player') return W.dead;
 if (s.dead || s.age < 18 || !(p.age >= 18)) return W.age;
 if (p.alive === false) return W.dead;
 if (together344(p)) return W.together;
 if (fin344(p.inner?.trust) < C344.loan.trust) return W.trust;
 if ((s.debts || []).some(d => d.personId === p.id && d.balance > .01 && (d.type !== 'friend' || T >= fin344(d.due) || d.missed > 0))) return fill344(W.late, { N: p });
 if (openBetween344(p)) return W.open;
 if (from !== 'player') { const a = rd344()?.ask?.[p.id]; if (a && fin344(a.until) > T) return fill344(W.pause, { N: p, D: when344(a.until) }); }
 if (freeOf344(from) + .001 < amount) return from === 'player' ? W.heroMoney : fill344(W.money, { N: p });
 return '';
}
// Ваши прошлые просрочки этому человеку (за keep месяцев).
function lateTo344(p) { const T = t344(); return (rd344()?.late || []).filter(e => e.k === 'friend' && e.pid === p.id && T - e.t <= C344.credit.keep).length; }
// Согласится ли человек одолжить вам: числа и что помогает/мешает.
function agree344(p, amount) {
 const O = C344.loan.odds, tr = fin344(p.inner?.trust), af = fin344(p.inner?.affection), str = fin344(p.inner?.strain);
 const kin = (() => { try { return typeof kinTree27590 === 'function' ? !!kinTree27590(p) : typeof relative2757 === 'function' && !!relative2757(p); } catch (e) { return false; } })();
 const free = freeOf344(p), margin = amount > 0 ? Math.max(0, free / amount) : 0;
 const parts = {
  trust: O.trust * cl344((tr - C344.loan.trust) / 45, 0, 1),
  aff: O.aff * cl344((af - 40) / 50, 0, 1),
  kin: kin ? O.kin : 0,
  margin: O.margin * cl344(Math.log(Math.max(1, margin)) / Math.log(6), 0, 1),
  late: -Math.min(O.lateMax, O.late * lateTo344(p)),
  strain: -O.strain * cl344(str / 100, 0, 1)
 };
 const p0 = Object.values(parts).reduce((n, v) => n + v, O.base);
 return { p: Math.round(cl344(p0, O.lo, O.hi) * 100) / 100, parts };
}
function amounts344() {
 const N = needHero344();
 return C344.loan.amounts.map(([k, n]) => ({ amt: nice344(N * k), n }));
}
function askList344() {
 if (!on344() || !s) return B344.friendLoanMenu?.();
 const A = amounts344(), mid = A[1], list = (typeof closeCircle === 'function' ? closeCircle() : s.people.filter(p => p.alive)).filter(p => p && p.id !== 'player' && p.alive !== false && p.age >= 18);
 const opts = list.slice(0, 14).map(p => {
  const why = loanWhy344(p, 'player', A[0].amt), o = why ? null : agree344(p, mid.amt), w2 = why ? '' : loanWhy344(p, 'player', mid.amt);
  return { label: 'Попросить в долг · ' + p.name, hint: why || (w2 ? fill344(T344.askList.hint, { X: pct344(agree344(p, A[0].amt).p) }) : fill344(T344.askList.hint, { X: pct344(o.p) })), disabled: !!why, why, fn: () => askMenu344(p.id) };
 });
 const ok = opts.some(o => !o.disabled);
 show(T344.askList.title, ok ? T344.askList.text : T344.askList.none, [...opts, { label: T344.card.back, fn: () => creditMenu344() }]);
}
function askMenu344(pid) {
 const p = person344(pid); if (!p) return;
 const A = amounts344(), rows = [], o = agree344(p, A[1].amt);
 const helps = [], hurts = [];
 for (const [k, v] of Object.entries(o.parts)) { const w = fill344(T344.askCard.why[k], { N: p }); if (v > .005) helps.push(w); else if (v < -.005) hurts.push(w); }
 if (helps.length) rows.push({ label: T344.askCard.helps, value: helps.join(', ') });
 if (hurts.length) rows.push({ label: T344.askCard.hurts, value: hurts.join(', ') });
 const opts = A.map(({ amt, n }) => {
  const why = loanWhy344(p, 'player', amt), q = agree344(p, amt);
  return { label: fill344(T344.askCard.opt, { S: money344(amt), M: n }), hint: why || fill344(T344.askCard.hint, { X: money344(amt / n), Y: pct344(q.p) }), disabled: !!why, why, fn: () => ask344(pid, amt, n) };
 });
 opts.push({ label: T344.card.back, fn: askList344 });
 card344('loanAsk344', fill344(T344.askCard.title, { N: p }), fill344(T344.askCard.text, { N: p }), rows, opts, 'Деньги');
}
// Попросить: бросок h2752 по человеку, месяцу и номеру попытки — тот же шанс, что на кнопке.
function ask344(pid, amt, n) {
 const p = person344(pid); if (!p || !adult344()) return false;
 if (loanWhy344(p, 'player', amt)) return false;
 const st = st344(), T = t344(), a = st.ask[pid] ?? { n: 0 }, o = agree344(p, amt);
 const yes = h344('ask|' + pid + '|' + T + '|' + a.n) < o.p;
 a.n++; a.t = T; st.ask[pid] = a;
 if (!yes) { a.until = T + C344.loan.pause; rec344([T344.rec.loanNo[0], pick344(T344.rec.loanNo[1], 'no|' + pid + '|' + T)], { N: p, S: money344(amt) }); return false; }
 const unit = amt * fx344(s.country, p.country);
 p.privateCash = Math.max(0, fin344(p.privateCash) - unit);
 s.cash += amt;
 const pay = amt / n;
 s.debts.push({ id: typeof id16 === 'function' ? id16('loan344') : 'loan344-' + T, type: 'friend', personId: pid, country: s.country, balance: amt, principal: amt, paid: 0, rate: 0, missed: 0,
  due: T + n, started: T, sched344: { n, pay, next: T + 1, t0: T } });
 try { if (typeof remember === 'function') remember(p, 'одолжил' + (p.gender === 'f' ? 'а' : '') + ' деньги с возвратом по частям'); } catch (e) { }
 rec344(T344.rec.loan, { N: p, S: money344(amt), X: money344(pay), D: when344(T + n) }, true);
 return true;
}

// ---------- вам должны ----------
// Вернёт ли вам в срок — готовность (без денег): заработок к расходам, доверие, доля платежа в его месяце, прошлые долги.
function repay344(p, amt, n) {
 const R = C344.loan.repay;
 let I = 0, N = 1;
 try { const x = income308(p); I = fin344(x.I); N = Math.max(1e-9, fin344(x.N, 1)); } catch (e) { }
 const r = I / N, tr = fin344(p.inner?.trust), payTheir = amt / n * fx344(s.country, p.country);
 const past = (rd344()?.lent || []).filter(l => l.pid === p.id && l.st !== 'open');
 const good = Math.min(R.goodMax, past.filter(l => l.st === 'done' && !l.late).length * R.good), bad = past.some(l => l.st === 'stuck') ? R.bad : 0;
 const v = R.base + R.inc * cl344((r - .4) / 1, 0, 1) + R.trust * cl344((tr - 40) / 50, 0, 1) - R.size * cl344(payTheir / Math.max(I, N * .3), 0, 1) + good - bad;
 return Math.round(cl344(v, R.lo, R.hi) * 100) / 100;
}
// План возврата при выдаче: '1' — хочет и может отдать в этот месяц, '0' — нет. Готовность: в срок — все n месяцев
// (h2752 < repay344), иначе k в срок, первая задержка, дальше через раз; деньги — модель его кошелька (wallet308 с его
// заработком и расходами income308, сумма займа уже в кошельке, платёж держится до месяца): не хватит — '0'. Всего не
// дольше tail × n месяцев. show — «вернёт в срок около N%»: готовность, если модель кошелька тянет все n платежей подряд, иначе 0.
function planFor344(p, id, amt, n) {
 const C = C344.loan.repay, R = repay344(p, amt, n), pay = amt / n, fxp = fx344(s.country, p.country);
 const will = h344('rp|' + id) < R, k = Math.floor(h344('rk|' + id) * n);
 let I = 0, N = 1; try { const x = income308(p); I = fin344(x.I); N = Math.max(1e-9, fin344(x.N, 1)); } catch (e) { }
 let w = fin344(p.privateCash) + amt * fxp, out = '', ones = 0, afford = true;
 for (let j = 0; j < C.tail * n && ones < n; j++) {
  const wants = will ? true : j < k || j > k && h344('rj|' + id + '|' + j) < C.half;
  const v = Math.min(pay, amt - ones * pay) * fxp;
  const can = w + 1e-6 >= v;
  if (j < n && !can) afford = false;
  const go = wants && can;
  out += go ? '1' : '0';
  if (go) { ones++; w -= v; }
  const next = Math.min(pay, Math.max(0, amt - ones * pay)) * fxp;
  try { w = calm344(() => wallet308(p, w, I, N, next)); } catch (e) { w = Math.max(0, w + I - N); }
 }
 return { R, plan: out, show: afford ? R : 0, afford };
}
// Сколько придёт на тике tick (в деньгах страны займа, потом — по курсу в страну, где вы сейчас). Ближайший месяц
// (holdT) — то, что человек уже отложил из кошелька в конце прошлого хода (l.hold); дальше — по плану.
function idx344(l, tick) { return tick - (l.t0 + 1); }
function lentAt344(l, tick) {
 if (!l || l.st !== 'open') return 0;
 const p = person344(l.pid); if (!p || p.alive === false) return 0;
 const h = fin344(l.holdT, -1);
 if (tick < h) return 0;
 if (tick === h) return fin344(l.hold) * fx344(l.cc);
 let left = Math.max(0, l.amt - fin344(l.got) - fin344(l.hold)), v = 0;
 for (let t = h + 1; t <= tick && left > .01; t++) {
  const i = idx344(l, t);
  v = i >= 0 && i < l.plan.length && l.plan[i] === '1' ? Math.min(l.pay, left) : 0;
  left -= v;
 }
 return (h + 1 <= tick ? v : 0) * fx344(l.cc);
}
// Плановый платёж на тике tick (до того, что есть в кошельке), в деньгах страны займа.
function plannedAt344(l, tick) {
 const i = idx344(l, tick);
 if (!l || l.st !== 'open' || i < 0 || i >= l.plan.length || l.plan[i] !== '1') return 0;
 return Math.min(l.pay, Math.max(0, l.amt - fin344(l.got)));
}
function lentDue344() { if (!on344() || !adult344()) return 0; const T = t344(); return (rd344()?.lent || []).reduce((n, l) => n + lentAt344(l, T), 0); }
// Отложить из кошелька на ближайший месяц: min(план, кошелёк). Не хватило — план сдвигается: ещё один месяц в конце.
function hold344(l, tick) {
 const p = person344(l.pid); if (!p || p.alive === false || l.st !== 'open') return;
 const v = plannedAt344(l, tick), have = Math.max(0, fin344(p.privateCash)) * fx344(p.country, l.cc);
 const h = Math.min(v, have);
 l.hold = h; l.holdT = tick; l.want = v;
 p.privateCash = Math.max(0, fin344(p.privateCash) - h * fx344(l.cc, p.country));
 if (v - h > .01 && l.plan.length < C344.loan.repay.tail * l.n + l.n) l.plan += '1';
}
function holdAll344() {
 const st = rd344(); if (!st || !on344()) return;
 const T = t344();
 for (const l of st.lent) if (l.st === 'open' && fin344(l.holdT, -1) <= T) hold344(l, T + 1);
}
// Кошелёк знает о долге: wallet308 не тратит то, что человек отдаст вам в ближайший месяц (как алименты 275.81).
function owes344(p) {
 const st = rd344(); if (!st || !p) return 0;
 const T = t344();
 return st.lent.reduce((n, l) => l.pid === p.id && l.st === 'open' ? n + plannedAt344(l, T + 1) * fx344(l.cc, p.country) : n, 0);
}
if (typeof wallet308 === 'function') {
 const b = wallet308;
 wallet308 = function (p, cash, I, need, more = 0, ...a) {
  let x = 0; try { x = on344() ? owes344(p) : 0; } catch (e) { x = 0; }
  return b.call(this, p, cash, I, need, fin344(more) + x, ...a);
 };
}
function lend344(id, mode) {
 const st = st344(), q = st.req;
 if (!q || q.id !== id || q.st !== 'open' || !adult344()) return false;
 const p = person344(q.pid); if (!p || p.alive === false) { q.st = 'gone'; return false; }
 const T = t344(), R = C344.loan.ask;
 if (mode === 'no') {
  q.st = 'no'; rel344(p, { strain: R.refuse.strain, trust: R.refuse.trust }, 'money');
  rec344(T344.rec.no, { N: p, S: money344(q.amt) }); return true;
 }
 const amt = mode === 'half' ? nice344(q.amt / 2) : q.amt;
 if (loanWhy344('player', p, amt)) return false;
 const n = q.n, pay = amt / n, lid = q.id + (mode === 'half' ? 'h' : ''), P = mode === 'gift' ? null : planFor344(p, lid, amt, n);
 if (typeof spend231 === 'function' ? !spend231(amt, 'money344') : (s.cash -= amt, false)) return false;
 p.privateCash = fin344(p.privateCash) + amt * fx344(s.country, p.country);
 q.st = mode;
 if (mode === 'gift') { rel344(p, { trust: R.gift.trust, affection: R.gift.aff }); rec344(T344.rec.gift, { N: p, S: money344(amt) }, true); return true; }
 const l = { id: lid, pid: p.id, cc: s.country, amt, n, pay, t0: T, plan: P.plan, R: P.show, st: 'open', late: 0, got: 0, hold: 0, holdT: -1 };
 st.lent.push(l);
 hold344(l, T + 1);
 rel344(p, { trust: R.lend.trust });
 rec344(T344.rec.lend, { N: p, S: money344(amt), X: money344(pay), D: when344(T + n) }, true);
 return true;
}
// Месяц: приходит то, что отложено (внутри месяца денег, до образа жизни 282 — как в прогнозе).
function lentMonth344() {
 const st = rd344(), T = t344();
 if (!st || st.lm === T) return; st.lm = T;
 for (const l of st.lent) {
  if (l.st !== 'open') continue;
  const p = person344(l.pid);
  if (!p || p.alive === false) {
   l.st = 'dead';
   const left = (l.amt - fin344(l.got)) * fx344(l.cc);
   if (p && left >= 1) rec344(T344.rec.dead, { N: p, S: money344(left) });
   continue;
  }
  if (fin344(l.holdT, -1) === T) {
   const v = fin344(l.hold), want = fin344(l.want);
   l.hold = 0;
   if (v > 0) {
    const x = v * fx344(l.cc);
    s.cash += x; s.clock.income = fin344(s.clock.income) + x;
    if (Number.isFinite(s.clock.receiptFinance)) s.clock.receiptFinance += x;
    l.got = fin344(l.got) + v;
   }
   if (want - v > .01 || !(want > 0) && idx344(l, T) >= 0 && idx344(l, T) < l.plan.length) {
    l.late++; rel344(p, { strain: C344.loan.ask.late.strain }, 'money');
    if (l.late === 1) rec344(T344.rec.late, { N: p });
   }
   if (l.got >= l.amt - .01) { l.st = 'done'; rec344(T344.rec.done, { N: p, S: money344(l.amt * fx344(l.cc)) }); continue; }
  }
  if (idx344(l, T) >= l.plan.length - 1 && !(plannedAt344(l, T + 1) > 0)) {
   l.st = 'stuck'; rel344(p, { strain: C344.loan.ask.stuck.strain, trust: C344.loan.ask.stuck.trust }, 'money');
   rec344(T344.rec.stuck, { N: p, S: money344((l.amt - l.got) * fx344(l.cc)) });
  }
 }
 if (st.lent.length > 60) st.lent = st.lent.filter((l, i) => l.st === 'open' || i >= st.lent.length - 40);
}
function forgive344(id) {
 const l = (rd344()?.lent || []).find(l => l.id === id && l.st === 'open'), p = l && person344(l.pid);
 if (!l || !p) return false;
 l.st = 'forgiven';
 rel344(p, { trust: C344.loan.ask.forgive.trust, strain: C344.loan.ask.forgive.strain });
 rec344(T344.rec.forgive, { N: p, S: money344((l.amt - l.got) * fx344(l.cc)) });
 creditMenu344();
 return true;
}
// Человек сам просит у вас: проверка — та же loanWhy344 с другой стороны.
function askCands344() {
 const R = C344.loan.ask, T = t344(), st = rd344();
 const list = (typeof closeCircle === 'function' ? closeCircle() : []).filter(p => p && p.id !== 'player' && p.alive !== false && p.age >= 18 && fin344(p.inner?.trust) >= R.trust);
 return list.filter(p => {
  if (T - fin344(st?.asked?.[p.id], -999) < R.again) return false;
  let I = 0, N = 1; try { const x = income308(p); I = fin344(x.I); N = Math.max(1e-9, fin344(x.N, 1)); } catch (e) { return false; }
  const short = fin344(p.privateCash) < R.need * N || I < R.lowInc * N;
  return short && !loanWhy344('player', p, askAmt344(p));
 });
}
function askAmt344(p) { const k = 1 + Math.floor(h344('am|' + p.id + '|' + Math.floor(t344() / 12)) * C344.loan.ask.max); return nice344(needOf344(p) * Math.min(C344.loan.ask.max, k)); }
function askMonth344(st, T) {
 const R = C344.loan.ask;
 if (st.req?.st === 'open') { if (T > st.req.until || (st.req.cc || s.country) !== s.country) { st.req.st = 'expired'; const p = person344(st.req.pid); if (p) rel344(p, { strain: R.expire.strain }, 'money'); } return; }
 if (T - st.lastAsk < R.gap) return;
 let f = 1; try { if (typeof freq277 === 'function') f = fin344(freq277('money344'), 1); } catch (e) { }
 if (h344('ask?|' + T) >= R.month * f) return;
 const list = askCands344(); if (!list.length) return;
 const p = list[Math.floor(h344('who|' + T) * list.length) % list.length], amt = askAmt344(p), n = amt > needOf344(p) * 1.5 ? 12 : 6;
 st.req = { id: 'req344-' + T + '-' + p.id, pid: p.id, amt, n, t: T, until: T + R.term, st: 'open', cc: s.country };
 st.lastAsk = T; st.asked[p.id] = T;
}
function reqOpen344() { const q = rd344()?.req; return on344() && q && q.st === 'open' && t344() <= q.until && (q.cc || s.country) === s.country && person344(q.pid)?.alive !== false ? q : null; }
function lendMenu344(id) {
 const q = reqOpen344(); if (!q || q.id !== id) return typeof toast === 'function' ? toast(T344.gone) : null;
 const p = person344(q.pid), T = t344(), W = T344.req, R = C344.loan.ask;
 const half = nice344(q.amt / 2), Rf = planFor344(p, q.id, q.amt, q.n).show, Rh = planFor344(p, q.id + 'h', half, q.n).show;
 const sure = r => r >= .005 ? 'около ' + pct344(r) + '%' : T344.req.noWay;
 const hintL = (a, r) => fill344(W.lendHint, { X: money344(a / q.n), M: q.n, Y: sure(r) });
 const rows = [
  { label: T344.rows.asks, value: money344(q.amt) },
  { label: T344.rows.back, value: money344(q.amt / q.n) + ' в месяц, ' + q.n + ' мес.' },
  { label: T344.rows.sure, value: sure(Rf) },
  { label: T344.rows.cash, value: money344(s.cash) }
 ];
 const w1 = loanWhy344('player', p, q.amt), w2 = loanWhy344('player', p, half), w3 = fin344(s.cash) + .001 < q.amt ? T344.why.heroMoney : '';
 const opts = [
  { label: fill344(W.lend, { S: money344(q.amt) }), hint: w1 || hintL(q.amt, Rf), disabled: !!w1, why: w1, fn: () => lend344(id, 'full') },
  { label: fill344(W.lendHalf, { S: money344(half) }), hint: w2 || hintL(half, Rh), disabled: !!w2, why: w2, fn: () => lend344(id, 'half') },
  { label: fill344(W.gift, { S: money344(q.amt) }), hint: w3 || fill344(W.giftHint, { X: R.gift.trust }), disabled: !!w3, why: w3, fn: () => lend344(id, 'gift') },
  { label: W.no, hint: fill344(W.noHint, { X: R.refuse.strain }), fn: () => lend344(id, 'no') }
 ];
 card344('loanReq344', fill344(W.title, { N: p }), fill344(pick344(W.text, 'rt|' + q.id), { N: p, S: money344(q.amt), X: money344(q.amt / q.n), D: when344(T + q.n) }), rows, opts, 'Деньги', 4);
}

// ======================= 3. Деньги и настроение =======================
let moodMemo344 = null;
function moodMoney344() {
 if (!on344() || !adult344()) return { v: 0, parts: {} };
 const T = t344(), key = s.cash + '|' + (s.debts || []).length;
 if (moodMemo344 && moodMemo344.s === s && moodMemo344.t === T && moodMemo344.k === key) return moodMemo344.r;
 const M = C344.mood, parts = {};
 let need = needHero344(), inc = 0, L = null;
 try { L = typeof lines27514 === 'function' ? lines27514() : null; } catch (e) { L = null; }
 if (L && !L.minor) {
  need = Math.max(need * .5, (L.out || []).filter(l => !/^lifestyle/.test(String(l.id))).reduce((n, l) => n + fin344(l.v), 0));
  inc = (L.inc || []).filter(l => !/^lent344/.test(String(l.id))).reduce((n, l) => n + fin344(l.v), 0);
 }
 const m = Math.max(0, fin344(s.cash)) / need;
 parts.cush = cl344(M.k * Math.log((1 + m) / (1 + M.ref)), M.cush[0], M.cush[1]);
 parts.m = m;
 const r = inc / need; parts.r = r;
 parts.inc = cl344(M.inc.k * Math.log(Math.max(r, 1e-3)), M.inc.lo, M.inc.hi);
 const recent = (rd344()?.late || []).some(e => T - e.t <= 3) || overdueNow344(s.country);
 parts.late = recent ? M.debt.late : 0;
 let pay = 0; try { pay = typeof debts27514 === 'function' ? debts27514(1).reduce((n, q) => n + fin344(q.pays[0]), 0) : 0; } catch (e) { }
 parts.heavy = inc > 0 && pay > M.debt.share * inc ? M.debt.heavy : 0;
 const ls = s.lifestyle282;
 parts.below = ls && fin344(ls.amt) > 0 && Number.isFinite(ls.target) && ls.target < ls.amt * M.below.at ? M.below.v : 0;
 const v = Math.round(cl344(parts.cush + parts.inc + parts.late + parts.heavy + parts.below, M.min, M.max) * 100) / 100;
 const out = { v, parts };
 moodMemo344 = { s, t: T, k: key, r: out };
 return out;
}
if (B344.moodBase27545) moodBase27545 = function (...a) {
 const T = B344.moodBase27545.apply(this, a);
 try { return T + moodMoney344().v; } catch (e) { console.error(e); return T; }
};

// ======================= 4. Прогноз и monthlyBudget =======================
// Строка «Возвращает долг · Имя» — во внешней lines27514: возврат своих денег — не заработок и не «покрытие расходов»,
// образ жизни 282 его не тратит (в его строках её нет); зачисление — внутри lifestyleBase282.monthlyFinance, до charge282,
// поэтому запас сверх предела 282 видит возврат и в месяце, и в прогнозе (row.cash прогноза уже с этой строкой).
function lentLines344(L) {
 try {
  if (!L || L.minor || !on344() || !adult344() || !Array.isArray(L.inc)) return L;
  const T = t344();
  for (const l of rd344()?.lent || []) {
   const v = lentAt344(l, T); if (!(v >= .5)) continue;
   L.inc.push({ id: 'lent344', lid: l.id, label: fill344(T344.line, { N: person344(l.pid) }), v, note: '' });
  }
 } catch (e) { console.error(e); }
 return L;
}
const lsb344 = typeof lifestyleBase282 === 'object' && lifestyleBase282 && typeof lifestyleBase282.lines27514 === 'function' && typeof lifestyleBase282.monthlyFinance === 'function';
if (B344.lines27514) lines27514 = function (...a) { return lentLines344(B344.lines27514.apply(this, a)); };
if (lsb344) {
 const bm = lifestyleBase282.monthlyFinance;
 lifestyleBase282.monthlyFinance = function (...a) { const out = bm.apply(this, a); try { if (on344() && adult344() && s.money344) lentMonth344(); } catch (e) { console.error(e); } return out; };
} else {
 if (B344.monthlyFinance) monthlyFinance = function (...a) { const out = B344.monthlyFinance.apply(this, a); try { if (on344() && adult344() && s.money344) lentMonth344(); } catch (e) { console.error(e); } return out; };
}
let busy344 = 0;
let taxMemo344 = null, inMonth344 = 0;
// Внутри хода месяца monthlyBudget — не «следующий месяц», а прогноз посреди расчёта трогать нельзя.
function taxNext344() {
 if (busy344 || inMonth344 || !s?.clock) return 0;
 if ((s.clock.month + 1) % 12 !== (s.birthMonth ?? 0)) return 0;
 const T = t344(), k = s.cash + '|' + (s.debts || []).length + '|' + (s.job?.salary ?? '');
 if (taxMemo344 && taxMemo344.s === s && taxMemo344.t === T && taxMemo344.k === k) return taxMemo344.v;
 busy344++;
 let v = 0;
 try { const f = typeof forecast27514 === 'function' ? forecast27514(1)?.[0] : null; v = Math.max(0, fin344(f?.tax)); }
 catch (e) { console.error(e); } finally { busy344--; }
 taxMemo344 = { s, t: T, k, v };
 return v;
}
if (B344.monthlyBudget) monthlyBudget = function (...a) {
 const b = B344.monthlyBudget.apply(this, a);
 if (!on344() || !adult344() || busy344) return b;
 try {
  const T = t344();
  // Долги с графиком: monthlyBudget делил остаток на месяцы до срока — ставим платёж ближайшего месяца.
  let fix = 0;
  for (const d of (typeof activeDebts === 'function' ? activeDebts() : []).filter(sched344)) {
   const approx = d.balance * debtRatio(d) / Math.max(1, fin344(d.due) - T), exact = schedDue344(d, T + 1) * debtRatio(d);
   fix += exact - approx;
  }
  b.debt += fix; b.free -= fix;
  // Возврат долга вам и налог года — нерегулярное: банк, ипотека, машина, «по карману» и «Погасить с резервом» (quiet282)
  // их не видят, как вклад 294 и авторские 326.
  if (!(typeof quiet282 !== 'undefined' && quiet282 > 0)) {
   const back = at27514(1, lentDue344);
   b.income += back; b.free += back; b.lent344 = back;
   const tax = taxNext344();
   if (tax > 0) { b.cost += tax; b.free -= tax; b.tax344 = tax; }
  }
 } catch (e) { console.error(e); }
 return b;
};
for (const k of ['advanceMonth', 'rollYear']) {
 const f = typeof window[k] === 'function' ? window[k] : null; if (!f) continue;
 const w = function (...a) { let out; inMonth344++; try { out = f.apply(this, a); } finally { inMonth344--; } if (k === 'advanceMonth') try { if (adult344()) holdAll344(); } catch (e) { console.error(e); } return out; };
 if (k === 'advanceMonth') advanceMonth = w; else rollYear = w;
}

// ======================= Месяц =======================
function month344() {
 if (!on344() || !s || s.dead || !s.clock) return;
 const T = t344();
 const st = st344();
 if (st.mt === T) return; st.mt = T;
 if (st.init == null) {
  // Снимок: пропуски кредитов, которые уже есть, — датой за oldAgo мес.
  st.late.push(...old344(T));
  st.init = T; st.lv = s.age >= 18 ? credit344(s.country).level : null; st.cc = s.country;
  return;
 }
 if (s.age < 18) return;
 const lv = credit344(s.country).level;
 // Хуже стало — «испорчена» (плохая); лучше — «выправилась»: из плохой в «были просрочки» (банк снова даёт, дороже) и из
 // просрочек в хорошую. Не чаще раза в recGap мес. на каждую запись.
 const R = { good: 0, some: 1, none: 0, bad: 2 }, gap = C344.credit.recGap;
 st.rt ??= {};
 if (st.lv && st.lv !== lv && st.cc === s.country) {
  const up = R[lv] < R[st.lv], key = lv === 'bad' ? 'bad' : up ? (lv === 'some' ? 'better' : 'good') : null;
  if (key && T - fin344(st.rt[key], -999) >= gap && rec344(T344.rec[key], {}, true)) st.rt[key] = T;
 }
 st.lv = lv; st.cc = s.country;
 askMonth344(st, T);
}
if (B344.autonomousMonth) autonomousMonth = function (...a) {
 const out = B344.autonomousMonth.apply(this, a);
 try { month344(); } catch (e) { console.error(e); }
 return out;
};

// ======================= Окно «Кредитная история и займы» =======================
function card344(kind, title, text, rows, opts, area, nMain = 3) {
 // Подписи главных — с одним пробелом: windows273 сравнивает так (в суммах неразрывные пробелы).
 const vis = (opts || []).filter(o => o && !o.hidden && !o.disabled && o.label !== T344.card.back).map(o => String(o.label).replace(/\s+/g, ' ').trim());
 if (typeof nextCard273 !== 'undefined') {
  nextCard273 = { kind, area: area || 'Деньги', build: () => ({ rows: rows || [], need: [], more: [], main: vis.slice(0, nMain), foot: (opts || []).some(o => o?.label === T344.card.back) ? [T344.card.back] : [], text: false, sub: text, mainSecondary: true, moreHint: '' }) };
  try { return show(title, '', opts); } finally { nextCard273 = null; }
 }
 return show(title, text, opts);
}
function creditMenu344() {
 if (!s) return;
 const C = T344.card, cr = credit344(s.country), T = t344(), rows = [];
 rows.push({ label: C.history, value: T344.levels[cr.level], note: T344.levelNote[cr.level] });
 rows.push({ label: C.seen, value: cr.n ? String(cr.n) : C.none, note: cr.last != null ? fill344(C.last, { D: typeof month273 === 'function' ? month273(cr.last, {}) : when344(cr.last) }) : '' }); // 275.96: «последняя — июль 2042», не родительный
 if (cr.heal) rows.push({ label: C.heal, value: fill344(C.healWhen, { D: when344(cr.heal) }) });
 const what = [cr.level === 'bad' ? C.whatBad : cr.level === 'some' ? fill344(C.whatSome, { X: pp344(bankAdd344(s.country)), Y: pp344(mortAdd344(s.country)) }) : C.whatGood];
 if (rentExtra344(s.country)) what.push(C.rentBad);
 rows.push({ label: C.what, value: what.join(' '), note: C.country });
 for (const d of (typeof activeDebts === 'function' ? activeDebts() : []).filter(sched344)) {
  const p = person344(d.personId);
  rows.push({ label: C.owe + ' · ' + (p?.name || ''), value: fill344(C.oweRow, { S: money344(d.balance * debtRatio(d)), X: money344(d.sched344.pay * debtRatio(d)) }) });
 }
 const lent = (rd344()?.lent || []).filter(l => l.st === 'open');
 for (const l of lent) {
  const p = person344(l.pid), i = T - (l.t0 + 1);
  rows.push({ label: C.owed + ' · ' + (p?.name || ''), value: fill344(C.owedRow, { S: money344((l.amt - l.got) * fx344(l.cc)), X: money344(l.pay * fx344(l.cc)) }), note: l.late ? fill344(C.owedLate, { N: p }) : '' });
 }
 const mm = moodMoney344();
 if (s.age >= 18 && on344()) {
  const P = mm.parts, why = [];
  why.push(P.m >= .5 ? fill344(C.moodWhy.cush, { X: Math.round(P.m) }) : C.moodWhy.noCush);
  if (Number.isFinite(P.r)) why.push(fill344(C.moodWhy.inc, { X: (Math.round(P.r * 10) / 10).toLocaleString('ru-RU') }));
  if (P.late) why.push(C.moodWhy.late);
  if (P.heavy) why.push(fill344(C.moodWhy.heavy, { X: Math.round(C344.mood.debt.share * 100) + '%' }));
  if (P.below) why.push(C.moodWhy.below);
  rows.push({ label: C.mood, value: fill344(C.moodText, { X: (mm.v > 0 ? '+' : mm.v < 0 ? '−' : '') + Math.abs(Math.round(mm.v * 10) / 10).toLocaleString('ru-RU') }), note: why.join(' · ') });
 }
 const opts = [{ label: C.ask, hidden: s.age < 18, disabled: s.dead || s.age < 18, fn: askList344 }];
 for (const l of lent) { const p = person344(l.pid); opts.push({ label: fill344(C.forgive, { N: p }), fn: () => forgive344(l.id) }); }
 opts.push({ label: C.back, fn: () => typeof financeMenu === 'function' ? financeMenu() : null });
 card344('credit344', C.title, C.howText, rows, opts, 'Деньги');
}

// «Финансы»: строка «Кредитная история», «Вам должны», налог года и кнопка в окно.
if (B344.financeBuild2734) financeBuild2734 = function (ctx, ...rest) {
 const card = B344.financeBuild2734.call(this, ctx, ...rest);
 try {
  if (!card || !on344() || !adult344() || !Array.isArray(card.rows)) return card;
  const cr = credit344(s.country);
  let at = card.rows.findIndex(r => r && r.label === 'Остаётся'); at = at < 0 ? card.rows.length : at + 1;
  const add = [{ label: T344.card.history, value: T344.levels[cr.level], note: cr.level === 'some' || cr.level === 'bad' ? T344.levelNote[cr.level] : '' }];
  const owed = (rd344()?.lent || []).filter(l => l.st === 'open').reduce((n, l) => n + (l.amt - l.got) * fx344(l.cc), 0);
  if (owed >= 1) add.push({ label: T344.card.owed, value: money344(owed) });
  card.rows.splice(at, 0, ...add);
 } catch (e) { console.error(e); }
 return card;
};
if (B344.financeOpts2734) financeOpts2734 = function (opts, ...rest) {
 const list = B344.financeOpts2734.call(this, opts, ...rest);
 try { if (on344() && adult344() && Array.isArray(list)) list.push({ label: T344.card.title, fn: creditMenu344 }); } catch (e) { console.error(e); }
 return list;
};
// «Попросить в долг у близкого» в «Долгах и бюджете» — новое окно.
if (B344.friendLoanMenu) friendLoanMenu = function (...a) { return on344() && s ? askList344() : B344.friendLoanMenu.apply(this, a); };

// ---------- «Ожидают ответа» ----------
function items344() {
 const q = reqOpen344(); if (!q) return [];
 const p = person344(q.pid);
 return [{ ref: { kind: 'loan344', id: q.id }, q: { status: 'offered' }, title: fill344(T344.req.item, { N: p }), note: fill344(T344.req.note, { S: money344(q.amt), D: when344(q.until) }), expires: q.until }];
}
if (B344.decisionItems24) decisionItems24 = function (...a) {
 const list = B344.decisionItems24.apply(this, a);
 try { const add = items344(); if (!Array.isArray(list) || !add.length) return list; return typeof merge27571 === 'function' ? merge27571(list, add) : [...list, ...add]; } catch (e) { console.error(e); return list; }
};
if (B344.decisionRecord24) decisionRecord24 = function (ref, ...a) { return ref?.kind === 'loan344' ? { status: 'offered' } : B344.decisionRecord24.call(this, ref, ...a); };
if (B344.decisionActive24) decisionActive24 = function (ref, ...a) { return ref?.kind === 'loan344' ? items344().some(i => i.ref.id === ref.id) : B344.decisionActive24.call(this, ref, ...a); };
if (B344.openDecision24) openDecision24 = function (kind, id, ...a) { return kind === 'loan344' ? lendMenu344(id) : B344.openDecision24.call(this, kind, id, ...a); };
if (B344.dismissKind59) dismissKind59 = function (ref, ...a) { return ref?.kind === 'loan344' ? (decisionActive24(ref) ? 'snooze' : null) : B344.dismissKind59.call(this, ref, ...a); };
if (B344.topic270) topic270 = function (ref, q, ...a) { return ref?.kind === 'loan344' ? 'loan344' : B344.topic270.call(this, ref, q, ...a); };
if (B344.actionCatalog24) actionCatalog24 = function (...a) {
 const list = B344.actionCatalog24.apply(this, a);
 try { if (on344() && Array.isArray(list)) list.push({ id: 'credit344', group: 'Деньги', label: T344.card.title, keywords: T344.find, reason: s && s.age < 18 ? 'С 18 лет' : '', fn: creditMenu344 }); } catch (e) { console.error(e); }
 return list;
};
// Подсказки старых экранов для долга с графиком: «по N в месяц до …», а не «вернуть всё к сроку».
if (typeof debtHint27514 === 'function') {
 const b = debtHint27514;
 debtHint27514 = function (q, ...a) {
  try { if (q?.d && sched344(q.d)) return 'по ' + money344(q.d.sched344.pay * debtRatio(q.d)) + '/мес.' + (q.last ? ' · до ' + when344(q.last) : ''); } catch (e) { console.error(e); }
  return b.call(this, q, ...a);
 };
}
// Банк при повторной проверке: платёж графика вместо «остаток / месяцы до срока».
if (typeof otherLoans2759 === 'function') {
 const b = otherLoans2759;
 otherLoans2759 = function (...a) {
  let v = b.apply(this, a);
  try {
   const T = t344();
   for (const d of (typeof activeDebts === 'function' ? activeDebts() : []).filter(sched344))
    v += Math.min(fin344(d.sched344.pay), d.balance) * debtRatio(d) - d.balance * debtRatio(d) / Math.max(1, fin344(d.due) - T);
  } catch (e) { console.error(e); }
  return v;
 };
}
// Прогноз денег родителя (parents303 repay303): долг ему по графику 344 приходит каждый месяц, а не целиком к сроку.
function schedAt344(d, t) {
 const g = d.sched344, n0 = fin344(g.next, Infinity);
 if (t < n0 || d.started === t) return 0;
 return Math.max(0, Math.min(fin344(g.pay), d.balance - (t - n0) * fin344(g.pay)));
}
if (typeof repay303 === 'function') {
 const b = repay303;
 repay303 = function (st, t, ...a) {
  const p = st?.p, sch = p ? (s.debts || []).filter(d => sched344(d) && d.personId === p.id && d.balance > .01) : [], dues = sch.map(d => d.due);
  sch.forEach(d => { d.due = Infinity; });
  let v;
  try { v = b.call(this, st, t, ...a); } finally { sch.forEach((d, i) => { d.due = dues[i]; }); }
  try { for (const d of sch) v += schedAt344(d, t) * fx344(d.country, p.country); } catch (e) { console.error(e); }
  return v;
 };
}
// Аренда через прежнее окно (moveHome 'rent' / 'room'): та же надбавка к залогу, что у объявлений.
if (typeof moveQuote40 === 'function') {
 const b = moveQuote40;
 moveQuote40 = function (mode, area, ...a) {
  const x = b.call(this, mode, area, ...a);
  try {
   const k = (mode === 'rent' || mode === 'room') && x ? rentExtra344(s.country) : 0;
   if (k > 0 && x.deposit > 0) { const add = x.deposit * k; x.deposit += add; x.needed = Math.max(0, fin344(x.moving) + x.deposit - fin344(x.refund)); x.credit344 = add; }
  } catch (e) { console.error(e); }
  return x;
 };
}
if (B344.transformLife274) transformLife274 = function (F, O, ...r) {
 const out = B344.transformLife274.call(this, F, O, ...r);
 try { if (F && F !== O && F.money344) delete F.money344; } catch (e) { console.error(e); }
 return out;
};
