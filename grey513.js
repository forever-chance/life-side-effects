'use strict';
// 513 «Серый заработок: последствия» (числа и тексты — grey513-data.js, окна очереди — grey513-win.js). Поверх 512:
// попались (caught513 — её зовёт resolve512) — следствие, обвинение, суд, приговор, срок как глава жизни, выход.
// 1. Дело — запись в прежнем списке дел суда 94 (s.justice91.cases94: justiceRecord91, ключ 'grey512_<вид>' в
//    justiceActs91), статус 'g513' на время следствия и суда (courtMonth94 его не трогает), поле g513 {k, st probe/
//    charged/deal, due, lawyer, deal, sev, got, cc, pid, t0}. После суда — прежние статусы 94: 'closed' (дело закрыли)
//    или 'convicted' с sentence {kind payment/probation/custody, starts, ends} — его видят courtCustody94 (работа,
//    учёба, поездки, неделя), heroAway416 'jail', освобождение courtMonth94, отбор при найме 488 (судимость).
// 2. Окно «Обвинение · Вид» (через шлюз, класс «ответ»): «Нанять адвоката · сумма» (spend231 = кнопка; «оправдают —
//    N%» = исход: тот же бросок h2752 по делу, что у «Ждать суда», порог выше), «Сделка со следствием» (вина признана,
//    приговор мягче), «Ждать суда без адвоката». Без ответа — суд без адвоката. Варианты — noTry351.
// 3. Приговор (verdict513): тяжесть = вид дела + прежние приговоры − сделка → штраф / условно / заключение; штраф и
//    всё полученное — со счёта, не хватает — счёт bill32 'grey513' с рассрочкой (в «Долгах», прогноз видит сам).
//    Срок: партнёр решает — ждать или уйти (chance436, уход — leave86 275.79); дети, о которых дома некому позаботиться,
//    — ко второму родителю делом 275.81 (applyGo498), нет и его — вместо срока условно (как и с животными); съёмное
//    жильё при сроке от home месяцев и пустом доме — loseAddress42; работа кончается записью reason jail513 / fired513
//    (вещи с работы и конверт — уволят и без срока). Быт за решёткой казённый (обёртка svcHome95 275.95).
// 4. Срок — глава: «Первые недели», свидания и письма близких (rel под calm513), мастерская, «Скоро на свободу»;
//    после — окно «На свободе» (позвонить родным / сразу искать работу 305 / прийти в себя).
// 5. След: резюме 299 × record.kNear / kFar (обёртка odds299), «Трудовая история» — строка о судимости, финал 309 —
//    факт grey513, отбор 488 — прежний. Дело закрыли — подозрение 512 не ниже heat.floor ещё heat.months месяцев.
// Отрисовка и окна не пишут; Math.random игры не тратится (h2752, chance436, rel — под calm513); верхних let/var нет.
// Под navigator.webdriver без window.__grey513On всё выключено (s побайтово как без файла). Продолжение 274 снимает s.grey513.

const B513 = {};
for (const k of ['autonomousMonth', 'odds299', 'whyWork415', 'workHistory415', 'facts309', 'svcHome95', 'courtMenu94', 'transformLife274', 'mustFree277'])
 B513[k] = typeof window[k] === 'function' ? window[k] : null;
const C513 = cfg513;

// ---------- Общее ----------
function lab513() { try { return !(typeof navigator !== 'undefined' && navigator.webdriver) || !!window.__grey513On; } catch (e) { return true; } }
function on513() { return typeof s !== 'undefined' && !!s && !s.dead && !!s.clock && lab513(); }
function t513() { return s?.clock?.ticks ?? 0; }
function h513(k) { return typeof h2752 === 'function' ? h2752('513|' + k) : .5; }
function fin513(v, d = 0) { v = Number(v); return Number.isFinite(v) ? v : d; }
function cl513(x, a, b) { return Math.max(a, Math.min(b, x)); }
function money513(v) { return typeof money === 'function' ? money(v) : String(Math.round(v)); }
function nice513(v) { v = fin513(v); if (v <= 0) return 0; const p = Math.pow(10, Math.max(0, Math.floor(Math.log10(v)) - 1)); return Math.max(1, Math.round(v / p) * p); }
function fx513(a, b) { try { const v = fxRate86(a, b || s.country); return Number.isFinite(v) && v > 0 ? v : 1; } catch (e) { return 1; } }
function person513(id) { return (s?.people || []).find(p => p && p.id === id) || null; }
function alive513(p) { return !!p && p.alive !== false; }
function given513(p) { if (!p) return ''; let n = ''; try { n = typeof given27536 === 'function' ? given27536(p) : ''; } catch (e) { n = ''; } return n || String(p.name || '').split(' ')[0] || ''; }
function when513(t) { try { if (typeof month273 === 'function' && typeof monthOf273 !== 'undefined') return month273(t, monthOf273); } catch (e) {} return 'через ' + Math.max(0, t - t513()) + ' мес.'; }
function mw513(m) { return T513.months[m] || (m % 12 === 0 && typeof years === 'function' ? years(m / 12) : m + ' мес.'); }
function yearOf513(t) { try { return s.year + Math.floor((s.clock.month + t - t513()) / 12); } catch (e) { return ''; } }
function calm513(key, fn) {
 const keep = Math.random; let a = Math.floor(h513('calm|' + key) * 4294967296) >>> 0;
 Math.random = function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
 try { return fn(); } finally { Math.random = keep; }
}
function fill513(t, o = {}, g = {}) {
 return String(t ?? '')
  .replace(/\[([^\[\]|]*)\|([^\[\]|]*)\]/g, (_, a, b) => s?.gender === 'f' ? b : a)
  .replace(/<([^<>|]*)\|([^<>|]*)>/g, (_, a, b) => g.n === 'f' ? b : a)
  .replace(/\{([A-Za-z]+)\}/g, (m, k) => o[k] != null ? String(o[k]) : m);
}
function pick513(list, k) { list = [].concat(list || []); return list.length ? list[Math.floor(h513(k) * list.length) % list.length] : ''; }
function rel513(p, d, key) { if (p && d && Object.keys(d).length) calm513('rel|' + key + '|' + p.id, () => { try { rel(p, d); } catch (e) {} }); }
function kindName513(k) { return (typeof T512 !== 'undefined' && T512.kinds[k]?.name) || k; }
function st513() { const z = s.grey513 ??= { v: 513, mt: null, sc: {}, out: {} }; z.sc ??= {}; z.out ??= {}; return z; }
function cases513() { return (s?.justice91?.cases94 || []).filter(q => q && q.g513); }
function case513(id) { return cases513().find(q => q.id === id) || null; }
function partner513() { try { const P = typeof currentPartner === 'function' ? currentPartner() : null; return alive513(P) ? P : null; } catch (e) { return null; } }
function rec513(title, text, must = false, tag = 'Правосудие') {
 const head = s.log?.[0], on = typeof ctx277 !== 'undefined' && Array.isArray(ctx277), cx = must ? 'grey513m' : 'grey513';
 if (on) ctx277.push(cx);
 try { log(title, text, tag, must); } catch (e) { console.error(e); }
 finally { if (on) { const i = ctx277.lastIndexOf(cx); if (i >= 0) ctx277.splice(i, 1); } }
 return !!s.log?.length && s.log[0] !== head;
}
// Имена дел в списке «Расследования и суд» — и у старых сохранений, если флаг выключен.
try { if (typeof justiceActs91 === 'object' && typeof cfg512 === 'object') for (const k of cfg512.order) justiceActs91['grey512_' + k] ??= { name: kindName513(k), criminal: true, fine: 0 }; } catch (e) {}
try { if (typeof courtStatuses94 === 'object') courtStatuses94.g513 ??= T513.status; } catch (e) {}

// ---------- Попались (её зовёт resolve512) ----------
function caught513(e, z) {
 if (!on513() || typeof justiceRecord91 !== 'function' || typeof courtCases94 !== 'function') return false;
 const T = t513(), K = cfg512.kinds[e.k];
 const q = justiceRecord91(courtCases94(), 'case94', { key: 'grey512_' + e.k, status: 'g513', history: [{ tick: T, status: 'g513', note: T513.status }],
  g513: { k: e.k, st: 'probe', due: T + C513.probe, lawyer: false, deal: false, sev: fin513(K?.sev), got: fin513(e.got), cc: e.cc, pid: e.pid, t0: T } });
 rec513(fill513(T513.caughtT, { K: kindName513(e.k) }), T513.caught, true);
 // Узнают все близкие (круг 512) — и холодок.
 try { for (const p of circle512(null)) { if (z.kn[p.id] == null) z.kn[p.id] = T; rel513(p, { strain: C513.learn.strain, trust: C513.learn.trust }, 'learn|' + q.id); } } catch (er) { console.error(er); }
 return true;
}

// ---------- Приговор ----------
function priors513(q) { const T = t513(); return (s?.justice91?.cases94 || []).filter(c => c && c !== q && c.status === 'convicted' && T - fin513(c.decided) <= C513.priorWin).length; }
function sev513(q, deal) { return Math.max(0, fin513(q.g513.sev) + Math.min(C513.priorCap, priors513(q)) - (deal ? 1 : 0)); }
function sentence513(q, deal) {
 const S = C513.sentence, x = { ...S[Math.min(S.length - 1, sev513(q, deal))] };
 if (deal && x.kind === 'custody') x.m = Math.max(C513.dealMin, Math.round(x.m / 2));
 return x;
}
function sText513(x) { return fill513(T513.sNames[x.kind], { M: mw513(x.m) }); }
function free513(q) { const G = q.g513; return G.deal ? 0 : Math.round(cl513(C513.free.base + (G.lawyer ? C513.free.lawyer : 0), 0, C513.free.max) * 100) / 100; }
function key513(q) { return '513|court|' + q.id; }
function fee513(q) { try { return nice513(fin513(c().cost) * C513.lawyer.fee * (1 + fin513(q.g513.sev) * C513.lawyer.k)); } catch (e) { return 0; } }
function fine513(q) { try { return Math.round(fin513(q.g513.got) * fx513(q.g513.cc, s.country) + fin513(c().cost) * C513.fine.k * (1 + sev513(q, q.g513.deal))); } catch (e) { return 0; } }
// Кому из детей и животных дома некому помочь, пока вы сидите.
function kidsHome513() {
 return (s.people || []).filter(p => alive513(p) && typeof ownChild53 === 'function' && ownChild53(p) && fin513(p.age) < 18 && p.country === s.country &&
  !(typeof with27581 === 'function' && with27581(p)));
}
function carerHome513(P) { return !!(P && P.cohabit && P.role === 'Партнер') || ['parents', 'host'].includes(s.housing?.mode); }
function petsHome513() { try { return (s.pets || []).filter(p => p.alive && (typeof familyPetMine270 !== 'function' || familyPetMine270(p))); } catch (e) { return []; } }
function bill513(amount) {
 const N = C513.fine.parts, T = t513(), amt = Math.round(amount);
 if (!(amt > 0) || typeof id16 !== 'function') return null;
 const d = { id: id16('bill32'), type: 'bill32', billKind32: 'grey513', creditor32: T513.billNote, country: s.country,
  balance: amt, principal: amt, rate: 0, payment: 0, paid: 0, missed: 0, started: T, due: T, history32: [{ tick: T, due: amt, paid: 0, added: amt }] };
 d.repayment35 = { id: id16('plan513'), status: 'active', remaining: amt, monthly: amt / N, next: T + 1, expectedEnd: T + N, missed: 0, history: [] };
 d.status32 = 'scheduled';
 s.debts = s.debts || []; s.debts.push(d);
 return d;
}
function payFine513(v) {
 if (!(v > 0)) return;
 const cash = Math.max(0, fin513(s.cash));
 const now = Math.min(cash, v);
 if (now > 0 && typeof spend231 === 'function') { if (spend231(now, T513.billNote, 'grey513:' + t513()) === false) { bill513(v); return; } }
 else if (now > 0) s.cash -= now;
 if (v - now > .5) bill513(v - now);
}
function jobEnd513(reason) {
 const j = s.job; if (!j) return;
 const c = j.company18 || null, T = t513();
 if (c) { c.history = Array.isArray(c.history) ? c.history : []; c.history.push({ tick: T, type: 'fired', title: j.title, salary: j.salary, grey513: true }); }
 try { path16().experience.employment.push({ reason, employerId: c?.id, title: j.title, profession: j.professionId, end: T, companyHistory: c?.history }); } catch (e) { console.error(e); }
 s.job = null; s.workHours = null;
 const L = typeof jobTitle27516 === 'function' ? jobTitle27516(j.title) : j.title;
 rec513(fill513(T513.jobT, { J: L }), T513.job[reason], false, 'Карьера');
}
function verdict513(q) {
 const G = q.g513, T = t513(), K = kindName513(G.k);
 q.decided = T;
 const ok = !G.deal && (typeof roll436 === 'function' ? roll436(key513(q)) : h513('court|' + q.id)) < free513(q);
 if (ok) {
  q.status = 'closed'; q.history.push({ tick: T, status: 'closed', note: T513.closed });
  G.st = 'closed'; G.heatUntil = T + C513.heat.months;
  rec513(fill513(T513.closedT, { K }), T513.closed, true);
  try { if (s.grey512) s.grey512.heat = Math.max(fin513(s.grey512.heat), C513.heat.floor); } catch (e) {}
  return;
 }
 let x = sentence513(q, G.deal), mercy = '';
 const P = partner513();
 if (x.kind === 'custody') {
  // Партнёр решает раньше: уйдёт — дома о детях заботиться некому.
  let stays = carerHome513(P);
  if (P && P.cohabit) {
   const L = C513.leave, lp = Math.round(cl513(L.base + fin513(P.inner?.strain) * L.strain + fin513(P.inner?.trust, 50) * L.trust + (P.married ? L.wed : 0), L.min, L.max) * 100) / 100;
   const gone = typeof chance436 === 'function' ? chance436('513|leave|' + P.id + '|' + q.id, lp).ok : h513('leave|' + q.id) < lp;
   if (gone) {
    const text = fill513(T513.leave, { N: given513(P) }, { n: P.gender });
    if (typeof leave86 === 'function') leave86(P, text); else { P.role = 'Бывший партнер'; P.cohabit = false; try { if (typeof endPair27579 === 'function') endPair27579(P, 'partner'); } catch (er) {} }
    stays = ['parents', 'host'].includes(s.housing?.mode);
   } else rec513(fill513(T513.stayT, { N: given513(P) }), fill513(T513.stay, { N: given513(P) }, { n: P.gender }), false, 'Семья');
  }
  const kids = stays ? [] : kidsHome513(), pets = stays ? [] : petsHome513();
  const noCarer = kids.filter(k => { const E = typeof otherParent446 === 'function' ? otherParent446(k) : null; return !(E && E.country === s.country && E.age >= 18); });
  if (noCarer.length || pets.length) { mercy = noCarer.length && pets.length ? 'both' : noCarer.length ? 'kids' : 'pets'; x = { kind: 'probation', m: C513.mercy }; }
  else for (const k of kids) {
   const E = otherParent446(k);
   try { if (typeof applyGo498 === 'function') { applyGo498(k, E); const cs = s.div27581?.c?.[E.id]; if (cs) cs.how = 'jail513'; } } catch (er) { console.error(er); }
   const R = E.gender === 'f' ? 'мамы' : 'папы';
   rec513(fill513(T513.kidsT, { R }), fill513(T513.kids, { C: given513(k), R, N: given513(E) }), false, 'Семья');
  }
 }
 q.status = 'convicted'; q.sentence = { kind: x.kind, starts: T, ends: T + fin513(x.m) };
 q.history.push({ tick: T, status: 'convicted', note: sText513(x) });
 G.st = 'done'; G.sent = { kind: x.kind, m: fin513(x.m), mercy };
 const fine = fine513(q); G.fine = fine;
 const vt = mercy ? fill513(T513.verdict.mercy, { W: T513.mercyWho[mercy], M: mw513(x.m), X: money513(fine) }) : fill513(T513.verdict[x.kind], { M: mw513(x.m), X: money513(fine) });
 rec513(fill513(T513.verdictT, { K }), vt, true);
 payFine513(fine);
 if (x.kind === 'custody') {
  try { if (typeof quit512 === 'function' && s.grey512?.cur) quit512('silent'); } catch (er) {}
  if (s.job) jobEnd513('jail513');
  if (s.housing?.mode === 'rent' && x.m >= C513.home && !carerHome513(partner513()) && typeof loseAddress42 === 'function') { try { loseAddress42(T513.home); } catch (er) { console.error(er); } }
  st513().sc[q.id] = { t0: T, next: T + C513.visit.gap[0], n: 0 };
 } else if (s.job && ['steal', 'bribe'].includes(G.k)) jobEnd513('fired513');
}

// ---------- Срок как глава и выход ----------
function inCustody513(q, T) { return q?.status === 'convicted' && q.sentence?.kind === 'custody' && q.sentence.starts <= T && T < q.sentence.ends; }
function visitors513() {
 const P = partner513();
 return (s.people || []).filter(p => alive513(p) && p.id !== 'player' && fin513(p.bond) >= C513.visit.bond && (p === P || (typeof close350 === 'function' && close350(p))));
}
function chapter513(q, T) {
 const z = st513(), c = z.sc[q.id] ??= { t0: q.sentence.starts, next: q.sentence.starts + C513.visit.gap[0], n: 0 }, S = T513.sc, m = T - q.sentence.starts;
 if (m === 1 && !c.first) { c.first = T; rec513(S.firstT, pick513(S.first, 'first|' + q.id), false, 'Правосудие'); return; }
 if (q.sentence.ends - T === 1 && !c.soon) { c.soon = T; rec513(S.soonT, pick513(S.soon, 'soon|' + q.id), false, 'Правосудие'); return; }
 if (m === 3 && !c.work) { c.work = T; rec513(S.workT, pick513(S.work, 'work|' + q.id), false, 'Правосудие'); return; }
 if (T >= c.next) {
  const G = C513.visit.gap; c.n = fin513(c.n) + 1; c.next = T + G[0] + Math.floor(h513('gap|' + q.id + '|' + c.n) * (G[1] - G[0] + 1));
  const V = visitors513();
  if (!V.length) { rec513(S.quietT, pick513(S.quiet, 'q|' + q.id + '|' + T), false, 'Правосудие'); return; }
  const p = V[Math.floor(h513('who|' + q.id + '|' + T) * V.length) % V.length];
  const letter = h513('letter|' + q.id + '|' + T) < .35;
  rec513(fill513(letter ? S.letterT : S.visitT, { N: given513(p) }), fill513(pick513(letter ? S.letter : S.visit, 'v|' + q.id + '|' + T), { N: given513(p) }, { n: p.gender }), false, 'Семья');
  rel513(p, { affection: C513.visit.aff }, 'visit|' + q.id + '|' + T);
 }
}
function mine513() { return !!s && ((s.pending || []).some(q => q?.type === 'grey513') || (s.director277?.g?.held || []).some(h => h?.q?.type === 'grey513')); }
function month513() {
 if (!on513()) return;
 const T = t513(), z = s.grey513;
 if (z && z.mt === T) return;
 const list = cases513(); if (!list.length) return;
 const Z = st513(); Z.mt = T;
 for (const q of list) {
  const G = q.g513;
  try {
   if (q.status === 'g513' && G.st === 'probe' && T >= G.due) {
    G.st = 'charged'; G.due = T + C513.trial;
    rec513(fill513(T513.chargeT, { K: kindName513(G.k) }), fill513(T513.charge, { D: when513(G.due) }));
    s.pending.push({ type: 'grey513', k: 'charge', c: q.id, t: T });
   } else if (q.status === 'g513' && ['charged', 'deal'].includes(G.st) && T >= G.due) verdict513(q);
   else if (inCustody513(q, T)) chapter513(q, T);
   else if (q.status === 'convicted' && q.sentence?.kind === 'custody' && T >= q.sentence.ends && !Z.out[q.id]) {
    Z.out[q.id] = T;
    s.pending.push({ type: 'grey513', k: 'out', c: q.id, t: T });
   }
   // Закрытое дело: подозрение 512 держится долго.
   if (q.status === 'closed' && T < fin513(G.heatUntil) && s.grey512) s.grey512.heat = Math.max(fin513(s.grey512.heat), C513.heat.floor);
  } catch (e) { console.error(e); }
 }
}
if (B513.autonomousMonth) autonomousMonth = function (...a) {
 const out = B513.autonomousMonth.apply(this, a);
 try { month513(); } catch (e) { window.__err513 = String(e && e.stack || e); console.error(e); }
 return out;
};

// ---------- Окна ----------
function skip513(q) {
 if (s.pending[0] === q) s.pending.shift();
 try { save(); } catch (e) {}
 if (s.pending.length) return resolvePending();
 if (!$('#modal').open && typeof settleChoice === 'function') { window.__gateRestore277 = 1; try { settleChoice(); } finally { window.__gateRestore277 = 0; } return; }
 render();
}
function openWin513(q) {
 if (!s || s.dead || !on513()) return skip513(q);
 const C = case513(q.c); if (!C) return skip513(q);
 const G = C.g513, T = t513(), K = kindName513(G.k), W = T513.win;
 const shift = () => { if (s.pending[0] !== q) return false; s.pending.shift(); return true; };
 if (q.k === 'charge') {
  if (C.status !== 'g513' || G.st !== 'charged' || G.lawyer) return skip513(q);
  const fee = fee513(C), sNo = sText513(sentence513(C, false)), sDeal = sText513(sentence513(C, true));
  const pL = Math.round(cl513(C513.free.base + C513.free.lawyer, 0, C513.free.max) * 100) / 100, pW = Math.round(cl513(C513.free.base, 0, C513.free.max) * 100) / 100;
  const poor = fin513(s.cash) < fee;
  const opts = [];
  if (typeof chanceOpt436 === 'function') {
   opts.push(chanceOpt436(fill513(W.lawyer, { X: money513(fee) }), key513(C), pL, () => {
    if (!shift()) return;
    if (typeof spend231 === 'function' && spend231(fee, 'Адвокат', 'grey513lawyer:' + C.id) === false) return;
    G.lawyer = true; rec513(fill513(T513.lawyerT, { K }), fill513(T513.lawyerR, { X: money513(fee) }));
   }, { word: W.lawyerWord, why: poor ? W.noMoney : undefined }));
   opts.push({ label: W.deal, hint: fill513(W.dealHint, { S: sDeal }), noTry351: true, fn: () => { if (!shift()) return; G.deal = true; G.st = 'deal'; G.due = Math.min(G.due, T + 1); rec513(fill513(T513.dealT, { K }), T513.dealR); } });
   opts.push(chanceOpt436(W.wait, key513(C), pW, () => { shift(); }, { word: W.waitWord }));
  }
  return show(fill513(W.head, { K }), fill513(W.text, { D: when513(G.due), S: sNo }), opts);
 }
 if (q.k === 'out') {
  const O = T513.out;
  const opts = [
   { label: O.call, hint: O.callHint, noTry351: true, fn: () => { if (!shift()) return; for (const p of visitors513().slice(0, 4)) rel513(p, { affection: C513.out.aff }, 'out|' + C.id); rec513(O.rec, O.recCall, false, 'Семья'); } },
   { label: O.job, hint: O.jobHint, noTry351: true, fn: () => { if (!shift()) return; try { if (typeof searchOn305 === 'function') searchOn305(null, null); } catch (e) {} rec513(O.rec, O.recJob, false, 'Карьера'); } },
   { label: O.rest, hint: fill513(O.restHint, { M: C513.out.mood }), noTry351: true, fn: () => { if (!shift()) return; s.mood = cl513(fin513(s.mood, 50) + C513.out.mood, 0, 100); if (s.clock) s.clock.fatigue = cl513(fin513(s.clock.fatigue) + C513.out.fat, 0, 100); rec513(O.rec, O.recRest, false, 'Жизнь'); } }
  ];
  return show(O.head, O.text, opts);
 }
 return skip513(q);
}
if (B513.courtMenu94) courtMenu94 = function (id, ...a) {
 const q = case513(id);
 if (!q || !on513()) return B513.courtMenu94.call(this, id, ...a);
 const G = q.g513, rows = [kindName513(G.k), q.status === 'g513' ? T513.status : (courtStatuses94[q.status] || '')];
 if (q.status === 'g513') rows.push(when513(G.due));
 if (G.sent) rows.push(sText513(G.sent));
 return show(T513.win.head.replace('{K}', kindName513(G.k)), rows.filter(Boolean).join(' · '), [{ label: 'К списку дел', fn: () => { if (typeof courtList94 === 'function') courtList94(); } }]);
};

// ---------- Быт за решёткой казённый (как служба 333) ----------
function jailHome513(t) {
 try {
  if (!on513() || fin513(s.age) < 18) return false;
  const q = cases513().find(c => inCustody513(c, t)); if (!q) return false;
  const P = partner513(); if (P && P.cohabit && P.country === s.country) return false;
  if (kidsHome513().length) return false;
  return true;
 } catch (e) { return false; }
}
if (B513.svcHome95) svcHome95 = function (t, ...a) { return B513.svcHome95.call(this, t, ...a) || jailHome513(t); };

// ---------- След судимости ----------
function record513(T = t513()) {
 let k = 1;
 for (const q of cases513()) {
  if (q.status !== 'convicted' || !q.sentence) continue;
  const since = T - fin513(q.sentence.ends);
  if (since < 0) continue;
  if (since <= C513.record.near) k = Math.min(k, C513.record.kNear);
  else if (since <= C513.record.far) k = Math.min(k, C513.record.kFar);
 }
 return k;
}
if (B513.odds299) odds299 = function (cc, fit, ctx = {}, ...r) {
 const o = B513.odds299.call(this, cc, fit, ctx, ...r);
 try {
  if (o && on513()) { const k = record513(); if (k < 1) { o.resume = Math.round(o.resume * k * 10000) / 10000; o.total = o.resume * o.interview; o.mul = fin513(o.mul, 1) * k; o.parts = { ...(o.parts || {}), rec513: k }; o.why513 = T513.resume; } }
 } catch (e) { console.error(e); }
 return o;
};
try { if (typeof lost305 === 'object' && lost305 && typeof lost305.add === 'function') lost305.add('fired513'); } catch (e) {}
if (B513.whyWork415) whyWork415 = function (e, ...a) {
 if (e && T513.why[e.reason]) return T513.why[e.reason];
 return B513.whyWork415.call(this, e, ...a);
};
function histLine513() {
 const L = [];
 for (const q of cases513()) {
  if (q.status === 'convicted' && q.g513?.sent) L.push(fill513(T513.hist, { S: sText513(q.g513.sent), Y: yearOf513(q.decided) }));
  else if (q.status === 'closed') L.push(fill513(T513.histFree, { Y: yearOf513(q.decided) }));
 }
 return L;
}
if (B513.workHistory415) workHistory415 = function (...a) {
 const L = on513() ? histLine513() : [];
 if (!L.length) return B513.workHistory415.apply(this, a);
 const keep = show;
 show = function (title, text, ...r) { show = keep; return keep.call(this, title, String(text || '') + '\n' + L.join('\n'), ...r); };
 try { return B513.workHistory415.apply(this, a); } finally { if (show !== keep) show = keep; }
};
if (B513.facts309) facts309 = function (L, ...rest) {
 const out = B513.facts309.call(this, L, ...rest);
 try {
  const H = L?.H, list = (H?.justice91?.cases94 || []).filter(q => q && q.g513);
  if (!L?.child && Array.isArray(out) && list.length) {
   const cv = list.filter(q => q.status === 'convicted' && q.g513.sent);
   const pick = cv.find(q => q.g513.sent.kind === 'custody') || cv[0];
   const text = pick ? fill513(T513.fact[pick.g513.sent.kind], { M: mw513(pick.g513.sent.m) }) : list.some(q => q.status === 'closed') ? T513.fact.free : '';
   if (text) {
    out.push({ k: 'grey513', v: cv.length, score: pick?.g513.sent.kind === 'custody' ? 1.6 : 1.1, text: typeof f309cap === 'function' ? f309cap(text) : text });
    out.sort((x, q) => q.score - x.score || String(x.k).localeCompare(String(q.k)));
   }
  }
 } catch (e) { console.error(e); }
 return out;
};

// ---------- Продолжение, записи ----------
if (B513.transformLife274) transformLife274 = function (F, O, ...r) {
 const out = B513.transformLife274.call(this, F, O, ...r);
 try { if (F && F !== O && F.grey513) delete F.grey513; } catch (e) { console.error(e); }
 return out;
};
if (B513.mustFree277) mustFree277 = function (title, ...a) {
 try { if (typeof ctx277 !== 'undefined' && Array.isArray(ctx277) && ctx277.includes('grey513m')) return true; } catch (e) {}
 return B513.mustFree277.call(this, title, ...a);
};
