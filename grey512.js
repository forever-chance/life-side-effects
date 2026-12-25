'use strict';
// 512 «Серый заработок» (числа и тексты — grey512-data.js, окна очереди — grey512-win.js). Только ненасильственный
// «серый» путь и только с 18 лет: работа без договора, перепродажа, бумаги со страховкой, чужие деньги через свой счёт,
// вещи с работы, конверт. Без насилия, оружия, наркотиков и подробностей «как сделать».
// 1. Предложение приходит через знакомого (не родня, не партнёр, близость от offer.bond, тот же город), когда есть
//    причина (долги 344 и просрочки, без работы, денег меньше месяца расходов, идущий удар 334); чаще при чертах
//    «Авантюрный», «Импульсивный» и осях 383 (мало доверия, «жить сейчас»). Окно очереди 'grey512' (класс «ответ»):
//    «Взяться · попадётесь — N%» (chance436: число на кнопке = исход, бросок h2752 при нажатии), «Отказаться»,
//    «Отказаться и больше не звать». Решения героя 382, свои планы 385/412 и проба 351 сюда не заходят: только нажатие
//    игрока (варианты — noTry351, при решении 382 — ничего).
// 2. Дело — s.grey512.cur {k, pid, t0, m, end, p — риск, r — бросок, caught, pay — в месяц (деньги страны дела), h —
//    часов в неделю, st on/quit, cc, got}. Деньги за тики t0+1…end — строкой «Серый заработок · Вид» во внешних
//    lines27514 (образ жизни 282 их не тратит как регулярные), зачисление — внутри lifestyleBase282.monthlyFinance,
//    monthlyBudget — at27514(1), но не под quiet282: банк и «по карману» этих денег не видят, в базу налога 266 они не
//    идут. Прогноз = факт. Часы — обязательство недели 276 (schedule23, строка «Серый заработок»), начало — через gate276.
// 3. Конец дела — в месяце end: попались (бросок при нажатии; вышли раньше — по уже сделанному: r < p·d/m) — запись
//    «Вскрылось · Вид» (или суд 513, если caught513 его забирает), подозрение s.grey512.heat растёт; не попались —
//    «Дело закончено», почти попались — «Чуть не попались» и heat. Работа без договора — окно «Ещё полгода?».
// 4. Кто знает — та же мера, что «кто что знает» 460 (knowAt460: близость, вес факта, задержка, общие близкие):
//    близкие узнают — «Догадывается · Имя» и холодок; партнёр — окно «Или это, или я · Имя» (выйти / пообещать
//    закончить / «это моё дело» — «уйдёт — N%» = исход); не сдержали слово — может уйти (leave86 275.86).
// 5. Выйти можно в любой момент — «Найти действие» → «Серый заработок» → «Выйти сейчас».
// Отрисовка и окна не пишут; Math.random игры не тратится (h2752, rel — под calm512); верхних let/var нет.
// Под navigator.webdriver без window.__grey512On всё выключено (s побайтово как без файлов). Продолжение 274 снимает s.grey512.

const B512 = {};
for (const k of ['autonomousMonth', 'advanceMonth', 'monthlyBudget', 'lines27514', 'schedule23', 'week276', 'actionCatalog24', 'transformLife274', 'mustFree277'])
 B512[k] = typeof window[k] === 'function' ? window[k] : null;
const C512 = cfg512, Z512 = { inM: 0 };

// ---------- Общее ----------
function lab512() { try { return !(typeof navigator !== 'undefined' && navigator.webdriver) || !!window.__grey512On; } catch (e) { return true; } }
function on512() { return typeof s !== 'undefined' && !!s && !s.dead && !!s.clock && lab512(); }
function t512() { return s?.clock?.ticks ?? 0; }
function h512(k) { return typeof h2752 === 'function' ? h2752('512|' + k) : .5; }
function fin512(v, d = 0) { v = Number(v); return Number.isFinite(v) ? v : d; }
function cl512(x, a, b) { return Math.max(a, Math.min(b, x)); }
function money512(v) { return typeof money === 'function' ? money(v) : String(Math.round(v)); }
function nice512(v) { v = fin512(v); if (v <= 0) return 0; const p = Math.pow(10, Math.max(0, Math.floor(Math.log10(v)) - 1)); return Math.max(1, Math.round(v / p) * p); }
function fx512(a, b) { try { const v = fxRate86(a, b || s.country); return Number.isFinite(v) && v > 0 ? v : 1; } catch (e) { return 1; } }
function person512(id) { return (s?.people || []).find(p => p && p.id === id) || null; }
function alive512(p) { return !!p && p.alive !== false; }
function given512(p) { if (!p) return ''; let n = ''; try { n = typeof given27536 === 'function' ? given27536(p) : ''; } catch (e) { n = ''; } return n || String(p.name || '').split(' ')[0] || ''; }
function cap512(t) { t = String(t || ''); return t.charAt(0).toUpperCase() + t.slice(1); }
function pct512(p) { return typeof pct436 === 'function' ? pct436(p) : Math.round(p * 100) + '%'; }
function when512(t) { try { if (typeof month273 === 'function' && typeof monthOf273 !== 'undefined') return month273(t, monthOf273); } catch (e) {} return 'через ' + Math.max(0, t - t512()) + ' мес.'; }
function mWords512(m) { return T512.months[m] || m + ' мес.'; }
function calm512(key, fn) {
 const keep = Math.random; let a = Math.floor(h512('calm|' + key) * 4294967296) >>> 0;
 Math.random = function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
 try { return fn(); } finally { Math.random = keep; }
}
function fill512(t, o = {}, g = {}) {
 return String(t ?? '')
  .replace(/\[([^\[\]|]*)\|([^\[\]|]*)\]/g, (_, a, b) => s?.gender === 'f' ? b : a)
  .replace(/<([^<>|]*)\|([^<>|]*)>/g, (_, a, b) => g.n === 'f' ? b : a)
  .replace(/\{([A-Za-z]+)\}/g, (m, k) => o[k] != null ? String(o[k]) : m);
}
function pick512(list, k) { list = [].concat(list || []); return list.length ? list[Math.floor(h512(k) * list.length) % list.length] : ''; }
function rd512() { return s?.grey512 || null; }
function st512() { const z = s.grey512 ??= { v: 512, cur: null, hist: [], kn: {}, heat: 0, next: null, never: false, since: null, last: null, ult: null, mt: null, n: 0 }; z.hist ??= []; z.kn ??= {}; return z; }
function cur512() { const z = rd512(); return z?.cur || null; }
function wageM512(cc) { try { return fin512(countries[cc || s.country]?.wage) / 12; } catch (e) { return 0; } }
function kindName512(k) { return T512.kinds[k]?.name || k; }
function rel512(p, d, key) { if (p && d && Object.keys(d).length) calm512('rel|' + key + '|' + p.id, () => { try { rel(p, d); } catch (e) {} }); }
function partner512() { try { const P = typeof currentPartner === 'function' ? currentPartner() : null; return alive512(P) ? P : null; } catch (e) { return null; } }
function dec382_512() { return typeof D382 !== 'undefined' && D382 && D382.dec > 0; }

// ---------- Записи ----------
function rec512(title, text, must = false, tag = 'Деньги') {
 const head = s.log?.[0], on = typeof ctx277 !== 'undefined' && Array.isArray(ctx277), cx = must ? 'grey512m' : 'grey512';
 if (on) ctx277.push(cx);
 try { log(title, text, tag, must); } catch (e) { console.error(e); }
 finally { if (on) { const i = ctx277.lastIndexOf(cx); if (i >= 0) ctx277.splice(i, 1); } }
 return !!s.log?.length && s.log[0] !== head;
}

// ---------- Дело: деньги, часы, риск ----------
function active512(e, t) { return !!e && t > e.t0 && t <= e.end && e.cc === s.country; }
// Деньги месяца t (в деньгах страны героя).
function pay512(t) { const e = cur512(); if (!on512() || !(s.age >= 18) || !active512(e, t)) return 0; return Math.round(fin512(e.pay) * fx512(e.cc, s.country)); }
function hoursAt512(t) { const e = cur512(); return on512() && e && t > e.t0 && t <= e.end ? fin512(e.h) : 0; }
function shown512() { return typeof shownTick284 === 'function' ? shownTick284() : t512() + 1; }
function heatNow512() { const z = rd512(); return cl512(fin512(z?.heat), 0, C512.heat.max); }
function risk512(k) {
 const z = rd512(), K = C512.kinds[k], T = t512(), R = C512.risk;
 const n = (z?.hist || []).filter(h => T - fin512(h.end) <= R.win).length;
 return Math.round(cl512(K.risk + Math.min(R.repeatCap, n * R.repeat) + heatNow512(), .01, R.max) * 100) / 100;
}
function kindOk512(k) {
 const K = C512.kinds[k]; if (!K) return false;
 if (K.nojob && s.job) return false;
 if (K.job && !s.job) return false;
 if (K.rank && !(fin512(s.job?.rank27524, 1) >= K.rank)) return false;
 return true;
}
function kinds512() { return C512.order.filter(kindOk512); }

// ---------- Причины и кто приходит ----------
function reasons512() {
 const out = [], T = t512();
 try { if ((s.debts || []).some(d => fin512(d.missed) > 0) || (s.money344?.late || []).some(l => T - fin512(l.t) <= 6)) out.push('debt'); } catch (e) {}
 try { if (!s.job && !(s.path16?.study) && s.age < 67) out.push('idle'); } catch (e) {}
 try { if (fin512(s.cash) < fin512(c().cost) / 12) out.push('poor'); } catch (e) {}
 try { if (s.fate334?.arc) out.push('fate'); } catch (e) {}
 return out;
}
function mul512() {
 const O = C512.offer; let m = 1;
 try { for (const id of (s.character43?.ids || [])) if (O.traits[id]) m *= O.traits[id]; } catch (e) {}
 try {
  if (typeof heroAxes383 === 'function') {
   const ax = heroAxes383() || {};
   if (fin512(ax.trust) < 0) m *= 1 + (-ax.trust) * O.trust;
   if (fin512(ax.save) < 0) m *= 1 + (-ax.save) * O.save;
  }
 } catch (e) {}
 return m;
}
function givers512() {
 const P = partner512();
 return (s.people || []).filter(p => alive512(p) && p.id !== 'player' && fin512(p.age) >= 18 && p !== P &&
  !['Партнер', 'Бывший партнер', 'Ребенок', 'Мать', 'Отец'].includes(p.role) &&
  !(typeof relative2757 === 'function' && relative2757(p)) && fin512(p.bond) >= C512.offer.bond &&
  p.country === s.country && (!p.city18 || p.city18 === (typeof residenceCity === 'function' ? residenceCity() : p.city18)));
}
function mine512() { return !!s && ((s.pending || []).some(q => q?.type === 'grey512') || (s.director277?.g?.held || []).some(h => h?.q?.type === 'grey512')); }
function freq512() { try { return typeof freq277 === 'function' ? freq277('grey512') : 1; } catch (e) { return 1; } }
function away512(T) { try { if (typeof heroAway416 === 'function' && heroAway416(T)) return true; } catch (e) {} try { if (typeof sickNow92 === 'function' && sickNow92()) return true; } catch (e) {} return false; }
// 512 по проверке: пока по прошлому делу идут следствие и суд (513, статус g513), с новыми предложениями не приходят.
function court512() { try { return (s?.justice91?.cases94 || []).some(q => q && q.g513 && q.status === 'g513'); } catch (e) { return false; } }
function offerMonth512(T) {
 const z = st512(), O = C512.offer;
 // 512 по проверке: и не тогда, когда в очереди уже ждёт другое окно (придёт в другой месяц).
 if (z.cur || z.never || mine512() || (s.pending || []).length || !(s.age >= C512.age) || away512(T) || court512()) return;
 if (z.next != null && T < z.next) return;
 const why = reasons512(); if (!why.length) return;
 let w = 0; for (const k of why) w += O.why[k] || 0;
 const p = O.p * Math.min(O.whyCap, w) * mul512() * freq512();
 if (!(h512('offer|' + T) < Math.min(.5, p))) return;
 const G = givers512(), ks = kinds512(); if (!G.length || !ks.length) return;
 const tot = G.reduce((a, q) => a + fin512(q.bond, 20), 0); let x = h512('giver|' + T) * tot, giver = G[0];
 for (const q of G) { x -= fin512(q.bond, 20); if (x <= 0) { giver = q; break; } }
 const k = ks[Math.floor(h512('kind|' + T) * ks.length) % ks.length];
 const wk = why[Math.floor(h512('why|' + T) * why.length) % why.length];
 z.next = T + O.gap[0] + Math.floor(h512('gap|' + T) * (O.gap[1] - O.gap[0] + 1));
 s.pending.push({ type: 'grey512', k: 'offer', n: giver.id, kind: k, why: wk, t: T });
}

// ---------- Начать, выйти, конец ----------
function start512(pid, k, ok, r, p, T0, quiet) {
 const z = st512(), K = C512.kinds[k], T = T0 ?? t512();
 const e = { k, pid, t0: T, m: K.m, end: T + K.m, p, r, caught: !!ok, pay: nice512(K.pay * wageM512(s.country)), h: K.h, st: 'on', cc: s.country, got: 0 };
 z.cur = e; z.n = fin512(z.n) + 1; if (z.since == null) z.since = T;
 const G = person512(pid);
 if (!quiet) rec512(fill512(T512.rec.startT, { K: kindName512(k) }), fill512(pick512(T512.rec.start, 'st|' + T), { N: given512(G), M: mWords512(K.m) }, { n: G?.gender }));
 return e;
}
function quit512(why) {
 const e = cur512(); if (!e) return false;
 const T = t512();
 if (T < e.end) { e.end = Math.max(e.t0, T); e.st = 'quit'; }
 if (why !== 'silent') { const G = person512(e.pid); rec512(fill512(T512.rec.quitT, { K: kindName512(e.k) }), fill512(T512.rec.quit, { N: given512(G) }, { n: G?.gender })); }
 return true;
}
// Попались ли: полное дело — бросок при нажатии; вышли раньше — по уже сделанному.
function caughtOf512(e) {
 if (e.st === 'quit') { const d = Math.max(0, e.end - e.t0); return d > 0 && fin512(e.r, 1) < fin512(e.p) * d / Math.max(1, e.m); }
 return !!e.caught;
}
function resolve512(e, T) {
 const z = st512(), caught = caughtOf512(e), G = person512(e.pid);
 z.hist.push({ k: e.k, t0: e.t0, end: e.end, got: e.got, caught, st: e.st }); z.hist = z.hist.slice(-20);
 z.cur = null; z.last = T;
 if (caught) {
  z.heat = cl512(fin512(z.heat) + C512.heat.caught, 0, C512.heat.max);
  let took = false;
  try { if (typeof caught513 === 'function') took = !!caught513(e, z); } catch (er) { console.error(er); }
  if (!took) caught512(e, T);
  return;
 }
 const near = e.st === 'on' && fin512(e.r, 1) < fin512(e.p) + C512.risk.near;
 if (near) { z.heat = cl512(fin512(z.heat) + C512.heat.near, 0, C512.heat.max); rec512(fill512(T512.rec.nearT, { K: kindName512(e.k) }), T512.rec.near); }
 else if (e.st === 'on') rec512(fill512(T512.rec.doneT, { K: kindName512(e.k) }), fill512(pick512(T512.rec.done, 'dn|' + T), { X: money512(fin512(e.got) * fx512(e.cc, s.country)) }));
 if (e.st === 'on' && e.k === 'env' && alive512(G) && kindOk512('env') && !z.never) s.pending.push({ type: 'grey512', k: 'renew', n: G.id, kind: 'env', t: T });
}
// Попались, а суда нет (513 выключен): о делах узнали близкие, подозрение надолго.
function caught512(e, T) {
 const z = st512();
 rec512(fill512(T512.rec.caughtT, { K: kindName512(e.k) }), T512.rec.caught, true);
 for (const p of circle512(person512(e.pid))) { if (z.kn[p.id] == null) z.kn[p.id] = T; rel512(p, { strain: C512.caught.strain, trust: C512.caught.trust }, 'caught|' + T); }
 s.mood = cl512(fin512(s.mood, 50) + C512.caught.mood, 0, 100);
}

// ---------- Кто знает ----------
function circle512(giver) {
 const P = partner512();
 return (s.people || []).filter(p => alive512(p) && p.id !== 'player' && p !== giver && fin512(p.age) >= C512.know.age &&
  (p === P || (typeof close350 === 'function' && close350(p))));
}
function fact512() { const z = rd512(); return z?.since != null ? { key: 'grey512', w: C512.know.w, t0: z.since } : null; }
function knows512(p) {
 const z = rd512(); if (!z || !p) return false;
 if (z.kn[p.id] != null) return true;
 const F = fact512(); if (!F) return false;
 try { return typeof knowAt460 === 'function' ? !!knowAt460(p, F).k : false; } catch (e) { return false; }
}
function knowMonth512(T) {
 const z = st512();
 if (z.since == null) return;
 if (!z.cur && z.last != null && T - z.last > C512.know.seen) { z.since = null; return; }
 const e = z.cur, giver = person512(e?.pid ?? z.hist.at(-1)?.pid), P = partner512();
 let told = false;
 for (const p of circle512(giver)) {
  if (z.kn[p.id] != null || !knows512(p)) continue;
  z.kn[p.id] = T;
  if (p === P) continue; // партнёр — окно ультиматума
  // 512 по проверке: запись — одна в месяц; остальные узнали тихо (холодок тот же).
  if (!told) told = rec512(fill512(T512.rec.susT, { N: given512(p) }), fill512(pick512(T512.rec.sus, 'sus|' + p.id + '|' + T), { N: given512(p) }, { n: p.gender }), false, 'Семья');
  rel512(p, { strain: C512.sus.strain, trust: C512.sus.trust }, 'sus|' + T);
 }
 // Ультиматум партнёра: один раз за «полосу» (since), пока дело идёт.
 if (P && z.kn[P.id] != null && e && (!z.ult || z.ult.since !== z.since) && !mine512()) s.pending.push({ type: 'grey512', k: 'ult', n: P.id, t: T });
 const U = z.ult;
 if (U && U.st === 'promise' && T >= U.until && !U.done) {
  U.done = T;
  const Q = person512(U.pid);
  if (z.cur && alive512(Q) && Q === P) leaveCheck512(Q, 'promise|' + U.until);
  else if (alive512(Q)) rec512(fill512(T512.rec.keptT, { N: given512(Q) }), fill512(T512.rec.kept, { N: given512(Q) }, { n: Q.gender }), false, 'Семья');
 }
}
function leaveP512(P) {
 const L = C512.ult.leave;
 const v = L.base + fin512(P.inner?.strain) * L.strain + fin512(P.inner?.trust, 50) * L.trust + (P.married ? L.wed : 0);
 return Math.round(cl512(v, L.min, L.max) * 100) / 100;
}
function leave512(P) {
 const text = fill512(T512.ult.leave, { N: given512(P) }, { n: P.gender });
 // 512 по проверке: уход и конец пары (275.79, 275.81, 341) — под calm512: случайные числа игры не тратятся.
 calm512('leave|' + P.id + '|' + t512(), () => {
  if (typeof leave86 === 'function') { leave86(P, text); return; }
  P.role = 'Бывший партнер'; P.cohabit = false;
  try { if (typeof endPair27579 === 'function') endPair27579(P, 'partner'); } catch (e) { console.error(e); }
  rec512(given512(P) + ' уходит', text, true, 'Расставание');
 });
}
function leaveCheck512(P, key) {
 const p = leaveP512(P);
 const ok = typeof chance436 === 'function' ? chance436('512|leave|' + P.id + '|' + key, p).ok : h512('leave|' + P.id + '|' + key) < p;
 if (ok) leave512(P);
 return ok;
}

// ---------- Месяц ----------
function month512() {
 if (!on512()) return;
 const z = rd512(); const T = t512();
 if (z && z.mt === T) return;
 if (z) z.mt = T;
 if (z?.cur && z.cur.cc !== s.country) { quit512('silent'); }
 if (z?.cur && T >= z.cur.end) { try { resolve512(z.cur, T); } catch (e) { console.error(e); } }
 if (z) { z.heat = Math.max(0, fin512(z.heat) - C512.heat.decay); if (z.heat < .001) z.heat = 0; }
 if (z) { try { knowMonth512(T); } catch (e) { console.error(e); } }
 try { offerMonth512(T); } catch (e) { console.error(e); }
}
if (B512.autonomousMonth) autonomousMonth = function (...a) {
 const out = B512.autonomousMonth.apply(this, a);
 try { month512(); } catch (e) { window.__err512 = String(e && e.stack || e); console.error(e); }
 return out;
};
if (B512.advanceMonth) advanceMonth = function (...a) {
 Z512.inM++;
 try { return B512.advanceMonth.apply(this, a); } finally { Z512.inM--; }
};

// ---------- Деньги ----------
function credit512() {
 const e = cur512(); if (!on512() || !e) return;
 const T = t512(); if (e.paidT === T) return;
 const v = pay512(T); e.paidT = T; if (!(v > 0)) return;
 s.cash += v; s.clock.income = fin512(s.clock.income) + v;
 if (Number.isFinite(s.clock.receiptFinance)) s.clock.receiptFinance += v;
 e.got = fin512(e.got) + fin512(e.pay);
}
if (typeof lifestyleBase282 === 'object' && lifestyleBase282 && typeof lifestyleBase282.monthlyFinance === 'function') {
 const bm = lifestyleBase282.monthlyFinance;
 lifestyleBase282.monthlyFinance = function (...a) { const out = bm.apply(this, a); try { if (on512() && Z512.inM && cur512()) credit512(); } catch (e) { window.__err512 = String(e && e.stack || e); console.error(e); } return out; };
}
function lines512(L) {
 try {
  if (!L || L.minor || !on512() || !Array.isArray(L.inc)) return L;
  const v = pay512(t512()); if (!(v >= .5)) return L;
  L.inc.push({ id: 'grey512', label: fill512(T512.line, { K: kindName512(cur512().k) }), v, note: T512.lineNote });
 } catch (e) { console.error(e); }
 return L;
}
if (B512.lines27514) lines27514 = function (...a) { return lines512(B512.lines27514.apply(this, a)); };
if (B512.monthlyBudget) monthlyBudget = function (...a) {
 const b = B512.monthlyBudget.apply(this, a);
 try {
  if (b && on512() && cur512() && s.age >= 18 && !(typeof quiet282 !== 'undefined' && quiet282 > 0) && !Z512.inM && typeof at27514 === 'function') {
   const v = at27514(1, () => pay512(t512()));
   if (v > 0) { b.income += v; if (Number.isFinite(b.free)) b.free += v; b.grey512 = v; }
  }
 } catch (e) { console.error(e); }
 return b;
};

// ---------- Неделя ----------
if (B512.schedule23) schedule23 = function (...a) {
 const q = B512.schedule23.apply(this, a);
 try { const h = q && s ? hoursAt512(shown512()) : 0; if (h > 0) { q.grey512 = h; if (Number.isFinite(q.total)) q.total += h; } } catch (e) { console.error(e); }
 return q;
};
if (B512.week276) week276 = function (...a) {
 const w = B512.week276.apply(this, a);
 try {
  const h = s ? hoursAt512(shown512()) : 0;
  if (w && Array.isArray(w.lines) && h > 0) {
   const i = w.lines.findIndex(l => l.key === 'other');
   if (i >= 0) { const rest = fin512(w.lines[i].hours) - h; if (Math.abs(rest) < .05) w.lines.splice(i, 1); else w.lines[i].hours = rest; }
   const j = w.lines.findIndex(l => l.kind === 'commitment' && l.key !== 'work' && l.key !== 'study');
   w.lines.splice(j < 0 ? w.lines.length : j, 0, { key: 'grey512', label: fill512(T512.week, { K: kindName512(cur512().k) }), hours: h, kind: 'commitment', lighten: '', area: 'plans' });
  }
 } catch (e) { console.error(e); }
 return w;
};

// ---------- Окна ----------
function skip512(q) {
 if (s.pending[0] === q) s.pending.shift();
 try { save(); } catch (e) {}
 if (s.pending.length) return resolvePending();
 if (!$('#modal').open && typeof settleChoice === 'function') { window.__gateRestore277 = 1; try { settleChoice(); } finally { window.__gateRestore277 = 0; } return; }
 render();
}
function data512(q) {
 const z = rd512(), G = person512(q.n);
 if (!on512() || !(s.age >= C512.age)) return null;
 if (q.k === 'offer') return !z?.cur && !z?.never && alive512(G) && kindOk512(q.kind) ? { G } : null;
 if (q.k === 'renew') return !z?.cur && !z?.never && alive512(G) && kindOk512('env') ? { G } : null;
 if (q.k === 'ult') { const P = partner512(); return z?.cur && P && P.id === q.n && (!z.ult || z.ult.since !== z.since) ? { G: P } : null; }
 return null;
}
// Взяться: через окно недели, если у дела есть часы. Бросок — при нажатии (ok из chance436).
function take512(q, ok, p) {
 if (dec382_512()) return;
 const K = C512.kinds[q.kind], T = t512(), r = typeof roll436 === 'function' ? roll436(key512(q)) : h512('ep|' + key512(q));
 // «Ещё полгода» — одна запись и только когда дело правда продолжилось (окно недели могли отклонить).
 const go = () => { if (cur512()) return; start512(q.n, q.kind, ok, r, p, T, q.k === 'renew'); if (q.k === 'renew') rec512(fill512(T512.rec.renewT, { K: kindName512('env') }), T512.rec.renew); };
 if (K.h > 0 && typeof gate276 === 'function' && !gate276({ label: fill512(T512.week, { K: kindName512(q.kind) }), hours: K.h, area: 'plans', go })) return;
 go();
}
function key512(q) { return '512|ep|' + q.kind + '|' + q.t + '|' + q.n; }
function openWin512(q) {
 if (!s || s.dead || !on512()) return skip512(q);
 let d = null; try { d = data512(q); } catch (e) { console.error(e); d = null; }
 if (!d) return skip512(q);
 const G = d.G, g = { n: G?.gender }, z = st512(), T = t512();
 const shift = () => { if (s.pending[0] !== q) return false; s.pending.shift(); return true; };
 if (q.k === 'offer' || q.k === 'renew') {
  const K = C512.kinds[q.kind], p = risk512(q.kind), X = money512(nice512(K.pay * wageM512(s.country)));
  const tk = { N: given512(G), K: T512.kinds[q.kind].text, X, M: mWords512(K.m) };
  const head = q.k === 'offer' ? fill512(T512.offer.head, tk) : fill512(T512.renew.head, { K: kindName512(q.kind) });
  let text = q.k === 'offer' ? fill512(T512.offer.text, tk, g) : fill512(T512.renew.text, tk, g);
  if (q.k === 'offer' && T512.offer.why[q.why]) text += ' ' + T512.offer.why[q.why];
  const label = q.k === 'offer' ? T512.offer.take + ' · ' + T512.kinds[q.kind].short : T512.renew.yes;
  const take = typeof chanceOpt436 === 'function' ? chanceOpt436(label, key512(q), p, ok => { if (!shift()) return; take512(q, ok, p); }, { word: T512.offer.takeWord })
   : { label, hint: T512.offer.takeWord + ' — ' + pct512(p), noTry351: true, fn: () => { if (!shift()) return; take512(q, h512('ep|' + key512(q)) < p, p); } };
  const opts = [take];
  if (q.k === 'offer') {
   opts.push({ label: T512.offer.no, hint: T512.offer.noHint, noTry351: true, fn: () => { if (!shift()) return; z.next = Math.max(fin512(z.next), T + C512.offer.again); rec512(fill512(T512.rec.noT, { N: given512(G) }), fill512(T512.rec.no, { N: given512(G) }, g)); } });
   opts.push({ label: T512.offer.never, hint: fill512(T512.offer.neverHint, { N: given512(G) }, g), noTry351: true, fn: () => { if (!shift()) return; z.never = true; rec512(fill512(T512.rec.neverT, { N: given512(G) }), fill512(T512.rec.never, { N: given512(G) }, g)); } });
  } else opts.push({ label: T512.renew.no, noTry351: true, fn: () => { if (!shift()) return; rec512(fill512(T512.rec.stopT, { K: kindName512('env') }), T512.rec.stop); } });
  return show(head, text, opts);
 }
 if (q.k === 'ult') {
  const P = G, tk = { N: given512(P), D: when512(T + C512.ult.promise) }, lp = leaveP512(P);
  const mark = st => { z.ult = { pid: P.id, since: z.since, st, t: T, until: T + C512.ult.promise }; };
  const opts = [
   { label: T512.ult.quit, hint: fill512(T512.ult.quitHint, tk, g), noTry351: true, fn: () => { if (!shift()) return; mark('quit'); quit512('silent'); rec512(fill512(T512.rec.ultT, tk), fill512(T512.rec.ultQuit, tk, g), false, 'Семья'); rel512(P, { trust: 2 }, 'ultq|' + T); } },
   { label: T512.ult.promise, hint: fill512(T512.ult.promiseHint, tk, g), noTry351: true, fn: () => { if (!shift()) return; mark('promise'); rec512(fill512(T512.rec.ultT, tk), fill512(T512.rec.ultPromise, tk, g), false, 'Семья'); } },
   typeof chanceOpt436 === 'function' ? chanceOpt436(T512.ult.mine, '512|leave|' + P.id + '|mine|' + T, lp, ok => { if (!shift()) return; mark('mine'); rec512(fill512(T512.rec.ultT, tk), fill512(T512.rec.ultMine, tk, g), false, 'Семья'); rel512(P, { strain: C512.ult.mine }, 'ultm|' + T); if (ok) leave512(P); }, { word: 'уйдёт' })
    : { label: T512.ult.mine, hint: fill512(T512.ult.mineHint, { P: pct512(lp) }), noTry351: true, fn: () => { if (!shift()) return; mark('mine'); } }
  ];
  return show(fill512(T512.ult.head, tk), fill512(T512.ult.text, tk, g), opts);
 }
 return skip512(q);
}

// «Найти действие» → «Серый заработок».
function menu512() {
 if (!on512()) return;
 const z = st512(), e = z.cur, T = t512(), M = T512.menu, rows = [];
 if (e && e.end > T) rows.push(fill512(M.cur, { K: kindName512(e.k), A: when512(e.t0 + 1), B: when512(e.end), X: money512(fin512(e.pay) * fx512(e.cc, s.country)), P: pct512(e.p) }));
 else rows.push(M.none);
 const kn = circle512(null).filter(p => z.kn[p.id] != null).map(given512);
 rows.push(kn.length ? fill512(M.know, { L: kn.join(', ') }) : M.knowNone);
 if (heatNow512() > .03) rows.push(M.heat);
 const opts = [];
 if (e && e.end > T) opts.push({ label: M.quit, hint: M.quitHint, noTry351: true, fn: () => { quit512(); } });
 if (!z.never) opts.push({ label: M.never, hint: M.neverHint, noTry351: true, fn: () => { z.never = true; } });
 opts.push({ label: M.close, fn: () => {} });
 return show(M.head, rows.join(' '), opts);
}
if (B512.actionCatalog24) actionCatalog24 = function (...a) {
 const list = B512.actionCatalog24.apply(this, a);
 try {
  const z = rd512();
  if (on512() && s.age >= 18 && z && (z.cur || z.hist?.length)) list.push({ id: 'grey512', group: 'Работа', label: T512.menu.act, keywords: T512.menu.actKeys, reason: '', fn: () => menu512() });
 } catch (e) { console.error(e); }
 return list;
};

// ---------- Семейные окна ждут окна 512; продолжение; записи ----------
// 512 по проверке: и окна 445–452 и прочих сборок, что читают cfg478.fam (busyRe446, waitsRe452/461).
try { if (typeof cfg478 === 'object' && cfg478 && cfg478.fam instanceof RegExp && !/grey512/.test(cfg478.fam.source)) cfg478.fam = new RegExp(cfg478.fam.source.replace(/\)\$$/, '|grey512)$')); } catch (e) { console.error(e); }
for (const k of ['busy298', 'busy300', 'busy303', 'busy311', 'busy324', 'busy338', 'busy339']) {
 try {
  const f = globalThis[k]; if (typeof f !== 'function') continue;
  const w = function (...a) { return f.apply(this, a) || (on512() && mine512()); };
  switch (k) { case 'busy298': busy298 = w; break; case 'busy300': busy300 = w; break; case 'busy303': busy303 = w; break; case 'busy311': busy311 = w; break; case 'busy324': busy324 = w; break; case 'busy338': busy338 = w; break; case 'busy339': busy339 = w; break; }
 } catch (e) { console.error(e); }
}
if (B512.transformLife274) transformLife274 = function (F, O, ...r) {
 const out = B512.transformLife274.call(this, F, O, ...r);
 try { if (F && F !== O && F.grey512) delete F.grey512; } catch (e) { console.error(e); }
 return out;
};
if (B512.mustFree277) mustFree277 = function (title, ...a) {
 try { if (typeof ctx277 !== 'undefined' && Array.isArray(ctx277) && ctx277.includes('grey512m')) return true; } catch (e) {}
 return B512.mustFree277.call(this, title, ...a);
};
