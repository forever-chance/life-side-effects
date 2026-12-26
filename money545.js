'use strict';
// 545 «Деньги и работа I» (BACKLOG «Полный остаток», деньги и работа; числа и тексты — money545-data.js; тест —
// tools/verify545_money.js). Подключается после файлов сборок, перед fixes27590*.js: все обёртки — внешние.
//  1. Прогноз 27514 — просьба ребёнка 55 о секции, которую решит герой 382 (если вы не ответите к сроку): решение — через
//     окно развилки на время снимка (cap420, как 420); «да» — с месяца после решения секция в расчёте (взнос — строкой
//     «Секции детей», как его возьмёт месяц). См. раздел 1 ниже.
//  2. Отложенное закрытие и продажа своего дела: «Закрыть в конце месяца» и «Продать в конце месяца» в окнах «Закрыть
//     дело?» и «Продать дело» (как «Уволиться в конце месяца» 353): план s.money545.biz {id, how close|sell, due, t, title},
//     пункт «Ожидают ответа» с «Оставить дело»; исполнение — в начале месяца due снаружи monthlyFinance, до денег (тем же
//     closeEnterprise152 / bzSell272, что кнопка «Закрыть» / «Продать»: счёт дела до месяца дела тот же, что был при
//     решении). Прогноз и строки «Финансов»: в месяц due — строка «Закрытие дела · …» (closeQuote330 — сколько придёт вам),
//     с этого месяца дело в расчёте закрыто (owner283 и всё, что смотрит на активное дело), налог за год в день рождения —
//     с выплаты сверх вложенного (обёртка taxFc27597). С долгом дела откладывать нельзя — только сейчас.
//  3. Выходное пособие br, mx, es, tr — по тому, как кончилась работа (cfg545.eos): обёртки eosLaw411, eosAmt411,
//     eosPay411; причина — запись истории работ (тип и reason), без неё — конец срочного договора (снимок 411 fx), пенсия
//     по возрасту (workEndAge283) или lossReason283 (его обёртки 284, 315, 27573, 533 знают, как работа кончится в прогнозе).
//     Снимок и тик — из eosMonths411 и eosPay411 (их зовут перед eosAmt411 и прогноз, и месяц): прогноз = факт.
//  4. Общий «Помогает / Мешает» — helpPick436, helpLine436, helpRows436; factors316 и factors27584 переведены на них
//     (тот же вывод — тест сверяет на случайных слагаемых).
// Под navigator.webdriver без window.__money545On разделы 1–3 выключены (s побайтово); раздел 4 — только вывод текста.
// Отрисовка и окна не пишут в s (кроме кнопок); случайные числа игры не тратятся; верхних let/var нет.
const B545 = {};
for (const k of ['show', 'monthlyFinance', 'at27514', 'lines27514', 'forecast27514', 'taxFc27597', 'decisionItems24', 'decisionRecord24', 'decisionActive24', 'openDecision24', 'dismissKind59', 'topic270', 'transformLife274', 'items27576', 'eosLaw411', 'eosAmt411', 'eosPay411', 'eosMonths411', 'factors316', 'factors27584', 'open420', 'predictRow411'])
 B545[k] = typeof window[k] === 'function' ? window[k] : null;
const C545 = cfg545;
const Z545 = { closed: null, S: null, t: null, why: null };

function on545() { try { return !(typeof navigator !== 'undefined' && navigator.webdriver) || !!window.__money545On; } catch (e) { return true; } }
function fin545(v, d = 0) { v = Number(v); return Number.isFinite(v) ? v : d; }
function t545() { return s?.clock?.ticks ?? 0; }
function fill545(text, o = {}) { return String(text || '').replace(/\{([A-Z])\}/g, (_, k) => o[k] !== undefined ? String(o[k]) : ''); }
function m545(v) { return typeof money === 'function' ? String(money(v)).replace(/ (?=[^\s\d]+$)/, '\u00a0') : String(Math.round(v)); }
function rec545(pair, o, tag = 'Своё дело') { try { log(fill545(pair[0], o), fill545(pair[1], o), tag); } catch (e) { console.error(e); } }

// =====================================================================================================================
// 2. Своё дело: закрыть или продать в конце месяца
// =====================================================================================================================
function st545() { return s.money545 ??= { v: 545 }; }
function owned545(id) { try { return [s.enterprise152, ...(s.otherEnterprises168 || [])].find(b => b && b.id === id) || null; } catch (e) { return null; } }
// План в силе: дело есть и работает (или закрыто только на время расчёта прогноза — withClosed545).
function bizPlan545() {
 if (!on545() || !s || s.dead) return null;
 const p = s.money545?.biz; if (!p) return null;
 const b = owned545(p.id);
 if (!b || !(b.status === 'active' || Z545.closed === b)) return null;
 return { p, b };
}
// Сколько придёт вам (те же числа, что окно «Закрыть дело?» / «Продать дело» 330).
function quote545(b, how) {
 try { if (typeof closeQuote330 === 'function') return closeQuote330(b, how === 'sell'); } catch (e) { console.error(e); }
 const share = b.partner158?.share ?? 0, price = how === 'sell' && typeof bzSalePrice272 === 'function' ? fin545(bzSalePrice272(b)) : 0;
 const total = how === 'sell' ? Math.max(0, fin545(b.cash) + price) : fin545(b.cash), payout = Math.max(0, total);
 const fx = typeof fxRate86 === 'function' ? fxRate86(b.country) : 1;
 return { you: (payout - Math.floor(payout * share)) * fx, tax: 0, debt: total < 0 ? -total : 0 };
}
function planBiz545(b, how) {
 if (!on545() || !s || s.dead || !b || b.status !== 'active' || bizPlan545()) return false;   /* 545 по проверке: устаревший план (дело уже закрыли кнопкой) не держит новое решение */
 const T = t545();
 st545().biz = { id: b.id, how, due: T + 1, t: T, title: b.title };
 rec545(how === 'sell' ? T545.biz.recPlanSell : T545.biz.recPlanClose, { X: b.title });
 return true;
}
function keepBiz545() {
 const P = bizPlan545(); if (!P) { if (s?.money545) delete s.money545.biz; return; }
 delete s.money545.biz;
 rec545(T545.biz.recKeep, { X: P.p.title });
}
// Начало месяца due, снаружи monthlyFinance (до денег и до месяца дела в autonomousMonth).
function begin545() {
 const p = s.money545?.biz; if (!p || s.dead) return;
 const T = t545(); if (T < p.due) return;
 delete s.money545.biz;
 if (T > p.due) { rec545(T545.biz.recStale, { X: p.title }); return; }
 const b = owned545(p.id);
 if (!b || b.status !== 'active') { rec545(T545.biz.recGone, { X: p.title }); return; }
 try {
  // 545 по проверке: запись «Своё дело закрыто / продано» — обязательная (кнопка «Закрыть» пишет её всегда, а в ходе месяца
  // её могли срезать лимиты режиссёра 277: деньги пришли бы без записи); прежнее текущее дело — снова текущее (как 330).
  const cur = s.enterprise152, on = typeof ctx277 !== 'undefined' && Array.isArray(ctx277);
  if (on) ctx277.push('money545b');
  try {
   if (p.how === 'sell' && typeof bzSell272 === 'function') bzSell272(b.id);
   else { if (typeof selectEnterprise168 === 'function') selectEnterprise168(b.id); closeEnterprise152(b.id); }
  } finally { if (on) { const i = ctx277.lastIndexOf('money545b'); if (i >= 0) ctx277.splice(i, 1); } }
  if (cur && cur !== b && cur.status === 'active' && s.enterprise152 !== cur && typeof selectEnterprise168 === 'function') selectEnterprise168(cur.id);
 } catch (e) { console.error(e); }
}
try { if (typeof recordRules277 !== 'undefined' && Array.isArray(recordRules277)) recordRules277.unshift(['must', { fn: 'money545b', t: ['Своё дело закрыто', 'Своё дело продано'] }]); } catch (e) { console.error(e); }
if (typeof mustFree277 === 'function') {
 const b = mustFree277;
 mustFree277 = function (title, ...a) {
  try { if (typeof ctx277 !== 'undefined' && Array.isArray(ctx277) && ctx277.includes('money545b') && /^Своё дело (закрыто|продано)$/.test(String(title))) return true; } catch (e) {}
  return b.call(this, title, ...a);
 };
}
function open545() {
 const p = s?.money545?.biz; if (!p || s.dead || !s.clock) return;
 if (fin545(p.due) <= t545()) { delete s.money545.biz; rec545(T545.biz.recStale, { X: p.title }); }
}
try {
 if (typeof open27569 !== 'undefined' && Array.isArray(open27569)) {
  const i = open27569.findIndex(x => x[0] === 'bootstrap61.js');
  open27569.splice(i < 0 ? open27569.length : i, 0, ['money545.js', () => open545()]);
 }
} catch (e) { console.error(e); }
try { if (typeof s !== 'undefined' && s && s.clock && Array.isArray(s.people) && s.people.length && on545()) open545(); } catch (e) { console.error(e); }
if (B545.monthlyFinance) monthlyFinance = function (...args) {
 try { if (on545() && s && !s.dead && s.clock) begin545(); } catch (e) { console.error(e); }
 return B545.monthlyFinance.apply(this, args);
};
// На тиках от due расчёт видит дело закрытым (owner283, пособия и помощь 283 и всё, что смотрит на активное дело).
function withClosed545(fn) {
 const P = bizPlan545();
 if (!P || Z545.closed || t545() < P.p.due || P.b.status !== 'active') return fn();
 const b = P.b; b.status = 'closed'; Z545.closed = b;
 try { return fn(); } finally { b.status = 'active'; Z545.closed = null; }
}
if (B545.at27514) at27514 = function (k, fn, ...rest) {
 if (!on545() || typeof fn !== 'function') return B545.at27514.call(this, k, fn, ...rest);
 return B545.at27514.call(this, k, function (...a) {
  let undo = null;
  try { undo = typeof kidApply545 === 'function' ? kidApply545() : null; } catch (e) { undo = null; }
  try { return withClosed545(() => fn.apply(this, a)); } finally { if (undo) for (let i = undo.length - 1; i >= 0; i--) try { undo[i](); } catch (e) {} }
 }, ...rest);
};
if (B545.lines27514) lines27514 = function (...args) {
 const L = B545.lines27514.apply(this, args);
 try {
  const P = bizPlan545();
  if (P && L && Array.isArray(L.inc) && t545() === P.p.due) {
   const q = quote545(P.b, P.p.how), v = fin545(q.you);
   if (v >= .5) L.inc.push({ id: 'biz545', label: fill545(P.p.how === 'sell' ? T545.biz.lineSell : T545.biz.lineClose, { X: P.p.title }), v, once: true, note: T545.biz.lineNote });
  }
 } catch (e) { console.error(e); }
 return L;
};
// Налог за год в день рождения: выплата сверх вложенного (как 27512/330 при закрытии) — в базе с месяца due.
if (B545.taxFc27597) taxFc27597 = function (t, rentTax, cash, k, T, c0, ...rest) {
 try {
  const P = bizPlan545();
  if (P && t && T + k >= P.p.due) {
   const q = quote545(P.b, P.p.how), rate = typeof taxRate266 === 'function' ? fin545(taxRate266()) : 0;
   const add = rate > 0 ? fin545(q.tax) / rate : 0;
   if (add > 0) t = { ...t, business: fin545(t.business) + add };
  }
 } catch (e) { console.error(e); }
 return B545.taxFc27597.call(this, t, rentTax, cash, k, T, c0, ...rest);
};
if (B545.forecast27514) forecast27514 = function (...args) {
 const out = B545.forecast27514.apply(this, args);
 try {
  const P = bizPlan545();
  if (P && Array.isArray(out)) for (const row of out) if (row.tick === P.p.due) { row.notes?.push(P.p.how === 'sell' ? T545.biz.forecastSell : T545.biz.forecastClose); break; }
 } catch (e) { console.error(e); }
 return out;
};
// Окна «Закрыть дело?» и «Продать дело»: вариант «… в конце месяца» сразу после «Закрыть» / «Продать».
function byTitle545(text) {
 try { if (typeof byTitle330 === 'function') return byTitle330(text); } catch (e) {}
 text = String(text || '');
 return (typeof ownedEnterprises168 === 'function' ? ownedEnterprises168() : []).filter(b => b.status === 'active' && b.title && (text.startsWith(b.title) || text.includes('«' + b.title + '»'))).sort((x, y) => y.title.length - x.title.length)[0] || null;
}
function laterOpt545(b, how) {
 const X = T545.biz, q = quote545(b, how), busy = !!bizPlan545(), debt = fin545(q.debt) > .5;
 const why = busy ? X.busyWhy : debt ? X.debtWhy : '';
 return { label: how === 'sell' ? X.sell : X.close, hint: why || (how === 'sell' ? X.sellHint : X.closeHint), disabled: !!why, why: why || undefined,
  fn: () => { if (why) return; planBiz545(b, how); try { if (typeof render === 'function') render(); } catch (e) {} } };
}
if (B545.show) show = function (title, text, opts, ...rest) {
 try {
  if (on545() && s && !s.dead && Array.isArray(opts) && (title === 'Закрыть дело?' || title === 'Продать дело')) {
   const how = title === 'Продать дело' ? 'sell' : 'close', b = byTitle545(text);
   const i = opts.findIndex(o => o && String(o.label || '') === (how === 'sell' ? 'Продать' : 'Закрыть'));
   if (b && i >= 0) { opts = opts.slice(); opts.splice(i + 1, 0, laterOpt545(b, how)); }
  }
 } catch (e) { console.error(e); }
 return B545.show.call(this, title, text, opts, ...rest);
};
// Пункт «Ожидают ответа»: передумать до конца месяца.
function bizItems545() {
 const P = bizPlan545(); if (!P) return [];
 const X = T545.biz;
 return [{ ref: { kind: 'biz545', id: 'biz:' + P.p.id + ':' + P.p.due }, q: { status: 'offered', expires: P.p.due }, title: P.p.how === 'sell' ? X.itemSell : X.item, note: fill545(X.itemNote, { X: P.p.title }), expires: P.p.due }];
}
function bizMenu545() {
 const P = bizPlan545(); if (!P || !s || s.dead) return;
 const X = T545.biz, q = quote545(P.b, P.p.how);
 const rows = [{ label: X.rowWhat, value: fill545(P.p.how === 'sell' ? X.rowSell : X.rowClose, { X: P.p.title }) }];
 if (fin545(q.you) >= .5) rows.push({ label: X.rowGet, value: fill545(X.rowGetV, { M: m545(q.you) }) });
 if (typeof nextCard273 !== 'undefined') nextCard273 = { kind: 'biz545', area: X.area, title: P.p.title, h2: 'sub', build: () => ({ rows, main: [X.keep, X.fine] }) };
 try { show(X.title, '', [{ label: X.keep, hint: X.keepHint, fn: () => { keepBiz545(); try { if (typeof render === 'function') render(); } catch (e) {} } }, { label: X.fine, fn: () => {} }]); }
 finally { if (typeof nextCard273 !== 'undefined') nextCard273 = null; }
}
if (B545.decisionItems24) decisionItems24 = function (...a) {
 const list = B545.decisionItems24.apply(this, a);
 try { const add = bizItems545(); if (!Array.isArray(list) || !add.length) return list; return typeof merge27571 === 'function' ? merge27571(list, add) : [...list, ...add]; } catch (e) { console.error(e); return list; }
};
if (B545.decisionRecord24) decisionRecord24 = function (ref, ...a) { return ref?.kind === 'biz545' ? { status: 'offered' } : B545.decisionRecord24.call(this, ref, ...a); };
if (B545.decisionActive24) decisionActive24 = function (ref, ...a) { return ref?.kind === 'biz545' ? bizItems545().some(i => i.ref.id === ref.id) : B545.decisionActive24.call(this, ref, ...a); };
if (B545.openDecision24) openDecision24 = function (kind, id, ...a) { return kind === 'biz545' ? bizMenu545() : B545.openDecision24.call(this, kind, id, ...a); };
if (B545.dismissKind59) dismissKind59 = function (ref, ...a) { return ref?.kind === 'biz545' ? null : B545.dismissKind59.call(this, ref, ...a); };
if (B545.topic270) topic270 = function (ref, q, ...a) { return ref?.kind === 'biz545' ? 'biz545' : B545.topic270.call(this, ref, q, ...a); };
if (B545.items27576) items27576 = function (...args) {
 const out = B545.items27576.apply(this, args);
 try {
  const P = bizPlan545();
  if (P && Array.isArray(out)) out.unshift({ key: 'biz545', label: T545.biz.commit, hours: 0, parts: [], hint: 'выход: ' + T545.biz.keep.toLowerCase(), gives: T545.biz.commitGives, lost: [], exit: { label: T545.biz.keep, fn: () => { keepBiz545(); if (typeof commitMenu27576 === 'function') commitMenu27576(); } } });
 } catch (e) { console.error(e); }
 return out;
};
if (B545.transformLife274) transformLife274 = function (F, O, ...rest) {
 const out = B545.transformLife274.call(this, F, O, ...rest);
 try { if (F && F !== O) delete F.money545; } catch (e) { console.error(e); }
 return out;
};

// =====================================================================================================================
// 3. Выходное пособие по причине конца работы (br, mx, es, tr)
// =====================================================================================================================
function eosRow545(law) { return on545() && C545.eos[law] ? C545.eos[law] : null; }
// Как кончилась работа снимка S к тику t: fired | contract | retired | quit.
function eosWhy545(S, t) {
 try {
  const list = typeof employment283 === 'function' ? employment283() : (path16()?.experience?.employment || []);
  /* 545 по проверке: закрытое дело 312 (closedBiz) — не конец работы: закрыв дело в месяц пособия (в т. ч. «в конце
     месяца»), причина становилась «ушли сами», а прогноз видел «срочный договор» */
  const e = list.filter(e => e && e.type !== 'closedBiz' && Number.isFinite(e.end) && e.end >= fin545(S?.t0, -1e9)).at(-1);
  if (e) {
   if (e.reason === 'retired283') return 'retired';
   if (e.reason === 'fixed-contract-ended') return 'contract';
   if (e.type === 'redundancy' || e.reason === 'employment-ended') return 'fired';
   return 'quit';
  }
  if (Number.isFinite(S?.fx) && S.fx <= fin545(t, t545())) return 'contract';
  if (!s.job && typeof workEndAge283 === 'function' && s.age >= fin545(workEndAge283(), 99)) return 'retired';
  /* 545 по проверке: работа кончается в этом месяце (contractEnds27530), а записи ещё нет — причину спрашиваем так, как её
     спрашивает пособие 283 в прогнозе: без работы на время вызова (withoutJob27530). Иначе обёртка 533 (предельный
     возраст — «уволили», ей нужен !s.job) отвечала «ушли сами», и прогноз пособия br/mx/es/tr расходился с месяцем. */
  const since = fin545(S?.t0), ending = !!s.job && typeof contractEnds27530 === 'function' && contractEnds27530();
  const r = typeof lossReason283 !== 'function' ? 'quit' : ending && typeof withoutJob27530 === 'function' ? withoutJob27530(lossReason283, null, [since]) : lossReason283(since);
  return r === 'fired' || r === 'contract' || r === 'retired' ? r : 'quit';
 } catch (e) { console.error(e); return 'quit'; }
}
function eosV545(law, months, salary, why) {
 const R = eosRow545(law), w = R?.why?.[why]; if (!w) return 0;
 if (months < fin545(w.min)) return 0;
 const basic = fin545(salary) / 12, v = basic / 30 * (fin545(w.fix) + fin545(w.d) * months / 12);
 return Math.max(0, w.cap ? Math.min(v, basic * w.cap) : v);
}
if (B545.eosLaw411) eosLaw411 = function (j, ...rest) {
 const r = B545.eosLaw411.call(this, j, ...rest);
 if (r || !on545()) return r;
 try {
  if (!j || !s || s.age < 18 || j.pred411) return null;
  const cc = typeof empCc411 === 'function' ? empCc411(j) : j.workplace?.country;
  return cc && eosRow545(cc) ? cc : null;
 } catch (e) { console.error(e); return null; }
};
if (B545.eosMonths411) eosMonths411 = function (S, t, ...rest) {
 Z545.S = S; Z545.t = t;
 return B545.eosMonths411.call(this, S, t, ...rest);
};
if (B545.eosAmt411) eosAmt411 = function (law, months, salary, ...rest) {
 if (!eosRow545(law)) return B545.eosAmt411.call(this, law, months, salary, ...rest);
 const why = Z545.S ? eosWhy545(Z545.S, Z545.t) : 'quit';
 Z545.why = why;
 return eosV545(law, months, salary, why);
};
if (B545.eosPay411) eosPay411 = function (S, months, ...rest) {
 if (!S || !eosRow545(S.law)) return B545.eosPay411.call(this, S, months, ...rest);
 if (typeof eosPaid411 === 'function' && eosPaid411(S.k)) return;
 const z = st411();
 z.eos[S.k] = t411();
 const keys = Object.keys(z.eos); if (keys.length > 24) delete z.eos[keys[0]];
 Z545.S = S; Z545.t = t411();
 const v = eosAmt411(S.law, months, S.sal) * fx411(S.cur, s.country), why = Z545.why;
 if (!(v >= .5)) return;
 s.cash += v; s.clock.income = fin545(s.clock.income) + v;
 if (Number.isFinite(s.clock.receiptFinance)) s.clock.receiptFinance += v;
 const W = T545.eos[S.law]?.[why] || '';
 const pair = typeof T428 === 'object' ? (S.emp ? T428.eosRec : T428.eosRecJob) : (S.emp ? T411.rec.eos : T411.rec.eosJob);
 const o = { E: S.emp, J: S.job, X: money411(v), Y: ym411(months), W };
 rec411(fill545(pair[0], o), fill545(pair[1], o).replace(/\s+$/, ''));
};

// =====================================================================================================================
// 1. Прогноз: просьбы ребёнка 55, которые решит герой 382
// =====================================================================================================================
// Окно просьбы ребёнка открывается тем же openDecision24, что пункт «Ожидают ответа»; снимок — cap420 (окно на время
// вызова — ловушка, s и страница возвращаются). Разовая цена выбранного варианта — строкой месяца решения.
if (B545.open420) open420 = function (it, ...rest) {
 const r = it?.ref;
 if (on545() && r?.kind === 'child55' && typeof openDecision24 === 'function') return () => openDecision24('child55', r.id);
 return B545.open420.call(this, it, ...rest);
};
// Секция по просьбе ребёнка: решение «да» записывает её (respondChild55: joined — тик решения), взнос берёт месяц после —
// childClubMonth55, строка «Секции детей» (kidClubs27514). В прогнозе: с месяца после решения секция — в состоянии на
// время расчёта (тот же взнос той же строкой), потом всё как было. Лагерь (оплата при отъезде, 307) и питомец (покупка
// делом 38) — не в этой сборке (CHANGES-545).
try { if (on545() && typeof PK411 !== 'undefined' && PK411.add) PK411.add('kid'); } catch (e) { console.error(e); }
// Кэш списка развилок 411 (sig411) не видит просьб детей — подпись дополняется ими.
if (typeof sig411 === 'function') { const b = sig411; sig411 = function (...a) { const r = b.apply(this, a); try { if (on545() && s?.childhood55) return r + '|' + (s.childhood55.requests || []).filter(q => q && q.status === 'offered').map(q => q.id + ':' + q.expires).join(','); } catch (e) {} return r; }; }
const YES545 = /^(Разрешить и организовать|Согласиться с условием)/i;
function kidReq545(id) { try { return typeof childhood55 === 'function' ? childhood55().requests.find(q => q.id === id) || null : null; } catch (e) { return null; } }
if (B545.predictRow411) predictRow411 = function (ctx, ...a) {
 const r = B545.predictRow411.call(this, ctx, ...a);
 try {
  if (!on545() || typeof decide420 !== 'function' || !(typeof pickOn411 === 'function' && pickOn411())) return r;
  const d = ctx.T + ctx.k - 1, M = typeof memo411 === 'function' ? memo411(ctx.T) : null; if (!M) return r;
  M.p420 ??= { dec: {}, car: null, elder: {} }; M.p545 ??= { club: {} };
  for (const P of ctx.items || []) {
   const R = P.it?.ref; if (!R || R.kind !== 'child55' || P.d !== d || P.K?.key !== 'kid') continue;
   const q = kidReq545(R.id); if (!q || q.kind !== 'club' || !q.type || M.p545.club[R.id]) continue;
   const D = decide420(M, R.kind + ':' + R.id, P.it, P.K, d, ctx.cash, ctx.k), p = D?.p;
   const lbl = p ? (typeof clean382 === 'function' ? clean382(p.label) : String(p.label || '')) : '';
   if (!p || !YES545.test(lbl)) { M.p545.club[R.id] = { no: 1 }; continue; }
   M.p545.club[R.id] = { d, pid: q.person, type: q.type, rid: R.id };
   const pp = typeof living === 'function' ? living(q.person) : null;
   const N = pp ? (typeof given27536 === 'function' ? given27536(pp) || pp.name : pp.name) : '';
   if (typeof note411 === 'function') note411(ctx.T + ctx.k, fill545(T545.kid.note2, { N, O: lbl }));
  }
 } catch (e) { console.error(e); }
 return r;
};
// На время расчёта месяца (тик ≥ решения + 1): секция ребёнка записана, как её запишет respondChild55.
function kidApply545() {
 const M = typeof Z411 === 'object' ? Z411.memo : null, C = M?.p545?.club;
 if (!C || M.s !== s) return null;
 const undo = [];
 for (const e of Object.values(C)) {
  if (!e || e.no || !(t545() >= e.d + 1)) continue;
  const p = typeof living === 'function' ? living(e.pid) : null; if (!p || typeof childState55 !== 'function') continue;
  const a = childState55(p); if (!Array.isArray(a.clubs) || a.clubs.some(m => m.type === e.type && m.status === 'active')) continue;
  const m = { id: 'pred545', type: e.type, country: p.country, city: p.city18 || residenceCity(), status: 'active', joined: e.d, sessions: 0 };
  a.clubs.push(m); undo.push(() => { const i = a.clubs.indexOf(m); if (i >= 0) a.clubs.splice(i, 1); });
 }
 return undo;
}
// =====================================================================================================================
// 4. Общий «Помогает / Мешает»
// =====================================================================================================================
// f — [[ключ, вклад], …]; textOf(ключ, знак) — подпись или пусто; group(ключ) — одна подпись на группу.
function helpPick436(f, textOf, o = {}) {
 const sign = o.sign > 0 ? 1 : -1, th = o.th ?? C545.help.th, max = o.max ?? C545.help.max, group = o.group || (k => k);
 const used = new Set(), out = [];
 for (const [k] of (f || []).filter(([, v]) => sign > 0 ? v > th : v < -th).sort((a, b) => sign > 0 ? b[1] - a[1] : a[1] - b[1])) {
  const txt = textOf(k, sign), g = group(k);
  if (!txt || used.has(g) || out.includes(txt)) continue;
  used.add(g); out.push(txt); if (out.length >= max) break;
 }
 return out;
}
function helpLine436(help, hurt, T = T545.help) {
 const out = [];
 if (help?.length) out.push(fill545(T.helps, { L: help.join(', ') }));
 if (hurt?.length) out.push(fill545(T.hurts, { L: hurt.join(', ') }));
 return out.join(' ');
}
function helpRows436(help, hurt, T = T545.help) {
 const rows = [];
 if (help?.length) rows.push({ label: T.helpsRow, value: help.join(', ') });
 if (hurt?.length) rows.push({ label: T.hurtsRow, value: hurt.join(', ') });
 return rows;
}
if (B545.factors316 && typeof T316 === 'object' && typeof group316 === 'object') factors316 = function (p, f) {
 try {
  const tx = (k, sg) => T316.factor[k]?.[sg > 0 ? 0 : 1];
  const pos = helpPick436(f, tx, { sign: 1, group: k => group316[k] || k }).map(x => fill316(x, { N: p?.name || '' }));
  const neg = helpPick436(f, tx, { sign: -1, group: k => group316[k] || k });
  return g316(p, helpLine436(pos, neg, { helps: T316.odds.helps, hurts: T316.odds.hurts }));
 } catch (e) { console.error(e); return B545.factors316.call(this, p, f); }
};
if (B545.factors27584 && typeof TX27584 === 'object') factors27584 = function (p, f) {
 try {
  const tx = (k, sg) => TX27584.factor[k]?.[sg > 0 ? 0 : 1];
  return g27584(p, helpLine436(helpPick436(f, tx, { sign: 1 }), helpPick436(f, tx, { sign: -1 }), { helps: TX27584.helps, hurts: TX27584.hurts }));
 } catch (e) { console.error(e); return B545.factors27584.call(this, p, f); }
};
